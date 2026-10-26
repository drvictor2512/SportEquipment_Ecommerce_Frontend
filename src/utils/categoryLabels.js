const CATEGORY_LABELS = [
    [/^(bong da p|other football)$/, 'Bóng đá khác'],
    [/^(test danh muc|custom sports)$/, 'Thể thao khác'],
    [/^(dung cu )?(bong da|football|soccer)$/, 'Bóng đá'],
    [/^(dung cu )?(cau long|badminton)$/, 'Cầu lông'],
    [/^(dung cu )?(bong ro|basketball)$/, 'Bóng rổ'],
    [/^(dung cu )?tennis$/, 'Quần vợt'],
    [/^(dung cu )?(tap gym|gym|fitness|the hinh)$/, 'Thể hình'],
    [/^(dung cu )?(chay bo|running)$/, 'Chạy bộ'],
    [/^(dung cu )?(tap luyen|training|the luc)$/, 'Tập luyện'],
    [/^(dung cu )?(ngoai troi|outdoor|leo nui|camping)$/, 'Ngoài trời'],
    [/^(dung cu )?(giay|footwear)$/, 'Giày thể thao'],
    [/^(dung cu )?(quan ao|trang phuc|apparel)$/, 'Quần áo thể thao'],
    [/^(dung cu )?(boi loi|swimming)$/, 'Bơi lội'],
    [/^(dung cu )?(bong chuyen|volleyball)$/, 'Bóng chuyền'],
    [/^(other sports|miscellaneous|hello)$/, 'Khác'],
];

const SUBCATEGORY_LABELS = new Map([
    ['gang tay thu mon', 'Găng tay thủ môn'],
    ['ao bong da', 'Áo bóng đá'],
    ['qua cau long', 'Quả cầu lông'],
    ['vot cau long', 'Vợt cầu lông'],
    ['luoi cau long', 'Lưới cầu lông'],
    ['bong ro', 'Bóng rổ'],
    ['vong ro', 'Vành rổ'],
    ['bang ro', 'Bảng rổ'],
    ['vot tennis', 'Vợt quần vợt'],
    ['bong tennis', 'Bóng quần vợt'],
    ['tui tennis', 'Túi quần vợt'],
    ['ta tay', 'Tạ tay'],
    ['ta don', 'Tạ đòn'],
    ['tham tap', 'Thảm tập'],
    ['day khang luc', 'Dây kháng lực'],
    ['giay', 'Giày'],
    ['hello', 'Khác'],
    ['van phuc', 'Đồ thể thao khác'],
]);

function normalizeName(name) {
    return name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .trim()
        .toLowerCase();
}

function hasNonEnglishCharacters(name) {
    return [...name].some((character) => character.codePointAt(0) > 0x7f);
}

export function getCategoryLabel(name, fallback = 'Thể thao khác') {
    if (!name) return fallback;

    const normalized = normalizeName(name);
    const match = CATEGORY_LABELS.find(([pattern]) => pattern.test(normalized));

    if (match) return match[1];
    if (hasNonEnglishCharacters(name)) return fallback;
    return name;
}

export function getSubCategoryLabel(name, parentName) {
    if (!name) return getCategoryLabel(parentName);

    const normalized = normalizeName(name);
    const knownLabel = SUBCATEGORY_LABELS.get(normalized);
    if (knownLabel) return knownLabel;

    if (normalized === 'qua bong') {
        const parentLabel = getCategoryLabel(parentName);
        if (parentLabel === 'Bóng đá') return 'Bóng đá';
        if (parentLabel === 'Bóng rổ') return 'Bóng rổ';
        if (parentLabel === 'Quần vợt') return 'Bóng quần vợt';
        return 'Bóng thể thao';
    }

    if (hasNonEnglishCharacters(name)) {
        return `Dụng cụ ${getCategoryLabel(parentName).toLowerCase()} khác`;
    }
    return name;
}
