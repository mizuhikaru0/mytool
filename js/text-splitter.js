// GANTI: Nama fungsi lama diubah menjadi splitByChars
export function splitByChars(content, maxChars) {
    const parts = content.split(/(\n\s*\n|\r\n\s*\r\n)/);
    const chunks = [];
    let currentChunk = [];
    let currentLength = 0;

    for (const part of parts) {
        const partLen = part.length;

        if (partLen > maxChars) {
            const sentences = part.split(/(?<=[.!?…])\s+/);

            for (const sentence of sentences) {
                if (
                    currentLength + sentence.length > maxChars &&
                    currentChunk.length > 0
                ) {
                    chunks.push(currentChunk.join("").trim());
                    currentChunk = [sentence];
                    currentLength = sentence.length;
                } else {
                    currentChunk.push(
                        currentChunk.length > 0 ? " " + sentence : sentence
                    );
                    currentLength += sentence.length;
                }
            }
            continue;
        }

        if (
            currentLength + partLen > maxChars &&
            currentChunk.length > 0
        ) {
            chunks.push(currentChunk.join("").trim());
            currentChunk = [part];
            currentLength = partLen;
        } else {
            currentChunk.push(part);
            currentLength += partLen;
        }
    }

    if (currentChunk.length > 0) {
        chunks.push(currentChunk.join("").trim());
    }

    return chunks.filter(chunk => chunk.trim().length > 0);
}

// BARU: Fungsi pembagi teks berdasarkan jumlah bagian secara merata
export function splitByParts(content, totalParts) {
    const cleanContent = content.trim();
    if (!cleanContent) return [];
    if (totalParts <= 1) return [cleanContent];

    const idealSize = Math.ceil(cleanContent.length / totalParts);
    const rawParagraphs = cleanContent.split(/\n\s*\n|\r\n\s*\r\n/).filter(Boolean);
    const units = [];

    for (const para of rawParagraphs) {
        if (para.length > idealSize * 0.8) {
            const sentences = para.split(/(?<=[.!?…])\s+/).filter(Boolean);
            sentences.forEach((s, idx) => {
                units.push({
                    text: s,
                    separator: idx === sentences.length - 1 ? "\n\n" : " "
                });
            });
        } else {
            units.push({
                text: para,
                separator: "\n\n"
            });
        }
    }

    const chunks = [];
    let currentChunk = "";
    let remainingChars = units.reduce((sum, u) => sum + u.text.length, 0);

    for (let i = 0; i < units.length; i++) {
        const unit = units[i];
        const remainingParts = totalParts - chunks.length;

        if (remainingParts <= 1) {
            currentChunk += (currentChunk ? unit.prevSep : "") + unit.text;
            continue;
        }

        const targetSize = remainingChars / remainingParts;
        const candidateLength = currentChunk.length + unit.text.length;
        const remainingUnitsAfterThis = units.length - 1 - i;

        if (
            currentChunk.length > 0 &&
            candidateLength > targetSize &&
            Math.abs(currentChunk.length - targetSize) <= Math.abs(candidateLength - targetSize) &&
            remainingUnitsAfterThis >= remainingParts - 1
        ) {
            chunks.push(currentChunk.trim());
            currentChunk = unit.text;
        } else {
            currentChunk += (currentChunk ? unit.prevSep : "") + unit.text;
        }

        if (i + 1 < units.length) {
            units[i + 1].prevSep = unit.separator;
        }
        remainingChars -= unit.text.length;
    }

    if (currentChunk.trim()) {
        chunks.push(currentChunk.trim());
    }

    return chunks;
}

// BARU: Fungsi utama pemilih mode
export function splitText(content, value, mode = "chars") {
    if (mode === "parts") {
        return splitByParts(content, value);
    }
    return splitByChars(content, value);
}

export function createSplitterState() {
    return {
        chunks: [],
        currentIndex: 0
    };
}

export function renderChunk(state) {
    if (!state.chunks.length) {
        return {
            text: "",
            counter: "Bagian: 0 / 0"
        };
    }

    const chunk = state.chunks[state.currentIndex];

    return {
        text: chunk,
        counter: `Bagian: ${state.currentIndex + 1} / ${state.chunks.length} (${chunk.length} karakter)`
    };
}

export function previousChunk(state) {
    if (state.currentIndex > 0) state.currentIndex--;
}

export function nextChunk(state) {
    if (state.currentIndex < state.chunks.length - 1) {
        state.currentIndex++;
    }
}
