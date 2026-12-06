'use client';

export const parseSection = (
    section: string
): { title: string; points: string[] } => {
    const [title, ...content] = section.split('\n');

    const cleanTitle = title.startsWith('#')
        ? title.replace(/^#+\s*/, '').trim()
        : title.trim();

    const points: string[] = [];
    let currentPoint = '';

    content.forEach((line) => {
        const trimmedLine = line.trim();
        if (/^[-•*]\s+/.test(trimmedLine) || /^\d+\.\s+/.test(trimmedLine)) {
            if (currentPoint) points.push(currentPoint.trim());
            currentPoint = trimmedLine;
        } else if (!trimmedLine) {
            if (currentPoint) points.push(currentPoint.trim());
            currentPoint = '';
        } else {
            currentPoint += (currentPoint ? ' ' : '') + trimmedLine;
        }
    });

    if (currentPoint) points.push(currentPoint.trim());

    return {
        title: cleanTitle,
        points: points.filter(
            (point) =>
                point && !point.startsWith('#') && !point.startsWith('[Choose')
        ),
    };
};

export function parsePoint(point: string) {
    const isNumbered = /^\d+\.\s*/.test(point);
    const isMainPoint = /^[-•*]\s+/.test(point);
    const emojiRegex = /[\u{1F300}-\u{1FAFF}]|[\u{2600}-\u{27BF}]/u;
    const hasEmoji = emojiRegex.test(point);
    const isEmpty = !point.trim();

    return { isNumbered, isMainPoint, hasEmoji, isEmpty };
}

export function parseEmojiPoint(content: string) {
    const cleanContent = content.replace(/^[-•*]\s*/, '').trim();
    const matches = cleanContent.match(
        /^([\p{Extended_Pictographic}\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]+)\s*(.*)$/u
    );
    if (!matches) return { emoji: '', text: cleanContent };
    const emoji = matches[1] || '';
    const text = matches[2] || cleanContent;
    return {
        emoji: emoji.trim(),
        text: text.trim(),
    };
}
