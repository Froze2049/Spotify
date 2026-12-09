const TRACK_V4_KIND = 10;
const HAS_LYRICS_FIELD = 18;
const HAS_LYRICS_TRUE_BYTES = new Uint8Array([0x90, 0x01, 0x01]);

function readVarint(buf, pos) {
	let val = 0;
	let shift = 0;
	let i = pos;
	while (i < buf.length && shift < 53) {
		const b = buf[i++];
		val += (b & 0x7f) * 2 ** shift;
		if ((b & 0x80) === 0) return { val, next: i };
		shift += 7;
	}
	// Handle 64-bit varints (>53 bits) safely by skipping remaining continuation bytes
	while (i < buf.length) {
		const b = buf[i++];
		if ((b & 0x80) === 0) return { val, next: i };
	}
	return null;
}

function encodeVarint(value) {
	const out = [];
	let v = value >>> 0;
	while (v >= 0x80) {
		out.push((v & 0x7f) | 0x80);
		v >>>= 7;
	}
	out.push(v);
	return new Uint8Array(out);
}

function encodeLenDelimited(fieldNumber, payload) {
	const tag = encodeVarint((fieldNumber << 3) | 2);
	const len = encodeVarint(payload.length);
	return concatBytes([tag, len, payload]);
}

function concatBytes(parts) {
	let total = 0;
	for (const p of parts) total += p.length;
	const out = new Uint8Array(total);
	let offset = 0;
	for (const p of parts) {
		out.set(p, offset);
		offset += p.length;
	}
	return out;
}

function parseFields(buf) {
	const fields = [];
	let pos = 0;
	while (pos < buf.length) {
		const start = pos;
		const tagRes = readVarint(buf, pos);
		if (!tagRes) return null;
		const tag = tagRes.val;
		pos = tagRes.next;
		const fieldNumber = Math.floor(tag / 8);
		const wireType = tag & 7;
		if (fieldNumber <= 0) return null;

		if (wireType === 0) {
			const valRes = readVarint(buf, pos);
			if (!valRes) return null;
			pos = valRes.next;
			fields.push({ fieldNumber, wireType, varint: valRes.val, raw: buf.subarray(start, pos) });
		} else if (wireType === 1) {
			if (pos + 8 > buf.length) return null;
			pos += 8;
			fields.push({ fieldNumber, wireType, raw: buf.subarray(start, pos) });
		} else if (wireType === 2) {
			const lenRes = readVarint(buf, pos);
			if (!lenRes) return null;
			pos = lenRes.next;
			if (pos + lenRes.val > buf.length) return null;
			const payload = buf.subarray(pos, pos + lenRes.val);
			pos += lenRes.val;
			fields.push({ fieldNumber, wireType, payload, raw: buf.subarray(start, pos) });
		} else if (wireType === 5) {
			if (pos + 4 > buf.length) return null;
			pos += 4;
			fields.push({ fieldNumber, wireType, raw: buf.subarray(start, pos) });
		} else {
			return null;
		}
	}
	return fields;
}

/**
 * Ensure Track protobuf field 18 (has_lyrics) is set to true (1).
 * Preserves all other fields byte-for-byte.
 * @param {Uint8Array} trackBytes
 * @returns {{bytes: Uint8Array, modified: boolean}}
 */
export function patchTrackHasLyrics(trackBytes) {
	const fields = parseFields(trackBytes);
	if (!fields || fields.length === 0) return { bytes: trackBytes, modified: false };

	let found = false;
	let modified = false;
	const parts = [];

	for (const f of fields) {
		if (f.fieldNumber === HAS_LYRICS_FIELD && f.wireType === 0) {
			found = true;
			if (f.varint !== 1) {
				parts.push(HAS_LYRICS_TRUE_BYTES);
				modified = true;
			} else {
				parts.push(f.raw);
			}
		} else {
			parts.push(f.raw);
		}
	}

	if (!found) {
		parts.push(HAS_LYRICS_TRUE_BYTES);
		modified = true;
	}

	return modified ? { bytes: concatBytes(parts), modified: true } : { bytes: trackBytes, modified: false };
}

function patchAnyTrack(anyBytes) {
	const fields = parseFields(anyBytes);
	if (!fields) return { bytes: anyBytes, modified: false };

	let modified = false;
	const parts = [];

	for (const f of fields) {
		if (f.fieldNumber === 2 && f.wireType === 2 && f.payload.length > 0) {
			const patched = patchTrackHasLyrics(f.payload);
			if (patched.modified) {
				parts.push(encodeLenDelimited(2, patched.bytes));
				modified = true;
				continue;
			}
		}
		parts.push(f.raw);
	}

	return modified ? { bytes: concatBytes(parts), modified: true } : { bytes: anyBytes, modified: false };
}

function patchEntityExtensionData(dataBytes) {
	const fields = parseFields(dataBytes);
	if (!fields) return { bytes: dataBytes, modified: false };

	let modified = false;
	const parts = [];

	for (const f of fields) {
		if (f.fieldNumber === 3 && f.wireType === 2 && f.payload.length > 0) {
			const patched = patchAnyTrack(f.payload);
			if (patched.modified) {
				parts.push(encodeLenDelimited(3, patched.bytes));
				modified = true;
				continue;
			}
		}
		parts.push(f.raw);
	}

	return modified ? { bytes: concatBytes(parts), modified: true } : { bytes: dataBytes, modified: false };
}

function patchExtensionDataArray(arrBytes) {
	const fields = parseFields(arrBytes);
	if (!fields) return { bytes: arrBytes, modified: false, patchedTracks: 0, kind: null, uris: [] };

	const kindField = fields.find(f => f.fieldNumber === 2 && f.wireType === 0);
	const kind = kindField ? kindField.varint : null;
	const uris = [];
	for (const f of fields) {
		if (f.fieldNumber === 3 && f.wireType === 2 && f.payload.length > 0) {
			const ef = parseFields(f.payload);
			const uf = ef?.find(x => x.fieldNumber === 2 && x.wireType === 2);
			if (uf && uris.length < 5) {
				try {
					uris.push(new TextDecoder().decode(uf.payload));
				} catch {}
			}
		}
	}

	if (kind !== TRACK_V4_KIND) return { bytes: arrBytes, modified: false, patchedTracks: 0, kind, uris };

	let modified = false;
	let patchedTracks = 0;
	const parts = [];

	for (const f of fields) {
		if (f.fieldNumber === 3 && f.wireType === 2 && f.payload.length > 0) {
			const patched = patchEntityExtensionData(f.payload);
			if (patched.modified) {
				parts.push(encodeLenDelimited(3, patched.bytes));
				modified = true;
				patchedTracks++;
				continue;
			}
		}
		parts.push(f.raw);
	}

	return modified
		? { bytes: concatBytes(parts), modified: true, patchedTracks, kind, uris }
		: { bytes: arrBytes, modified: false, patchedTracks: 0, kind, uris };
}

/**
 * Patch Spotify BatchedExtensionResponse protobuf so TRACK_V4 entries have has_lyrics = true.
 * Leaves non-TRACK_V4 responses untouched byte-for-byte.
 * @param {Uint8Array} rawBytes
 * @returns {{bytes: Uint8Array, modified: boolean, patchedTracks: number, kinds: number[], uris: string[]}}
 */
export function patchBatchedExtensionResponse(rawBytes) {
	if (!(rawBytes instanceof Uint8Array) || rawBytes.length === 0) {
		return { bytes: rawBytes, modified: false, patchedTracks: 0, kinds: [], uris: [] };
	}
	const fields = parseFields(rawBytes);
	if (!fields) return { bytes: rawBytes, modified: false, patchedTracks: 0, kinds: [], uris: [] };

	let modified = false;
	let patchedTracks = 0;
	const kinds = [];
	const uris = [];
	const parts = [];

	for (const f of fields) {
		if (f.fieldNumber === 2 && f.wireType === 2 && f.payload.length > 0) {
			const patched = patchExtensionDataArray(f.payload);
			if (patched.kind !== null) kinds.push(patched.kind);
			for (const u of patched.uris) {
				if (uris.length < 5 && !uris.includes(u)) uris.push(u);
			}
			if (patched.modified) {
				parts.push(encodeLenDelimited(2, patched.bytes));
				modified = true;
				patchedTracks += patched.patchedTracks;
				continue;
			}
		}
		parts.push(f.raw);
	}

	return modified
		? { bytes: concatBytes(parts), modified: true, patchedTracks, kinds, uris }
		: { bytes: rawBytes, modified: false, patchedTracks: 0, kinds, uris };
}
