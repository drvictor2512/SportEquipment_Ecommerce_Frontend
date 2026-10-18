const CATEGORY_LABELS = [
    [/^bong da p$/, 'Other Football'],
    [/^test danh muc$/, 'Custom Sports'],
    [/^(dung cu )?(bong da|football|soccer)$/, 'Football'],
    [/^(dung cu )?(cau long|badminton)$/, 'Badminton'],
    [/^(dung cu )?(bong ro|basketball)$/, 'Basketball'],
    [/^(dung cu )?tennis$/, 'Tennis'],
    [/^(dung cu )?(tap gym|gym|fitness|the hinh)$/, 'Fitness'],
    [/^(dung cu )?(chay bo|running)$/, 'Running'],
    [/^(dung cu )?(tap luyen|training|the luc)$/, 'Training'],
    [/^(dung cu )?(ngoai troi|outdoor|leo nui|camping)$/, 'Outdoor'],
    [/^(dung cu )?(giay|footwear)$/, 'Footwear'],
    [/^(dung cu )?(quan ao|trang phuc|apparel)$/, 'Apparel'],
    [/^(dung cu )?(boi loi|swimming)$/, 'Swimming'],
    [/^(dung cu )?(bong chuyen|volleyball)$/, 'Volleyball'],
];

const SUBCATEGORY_LABELS = new Map([
    ['gang tay thu mon', 'Goalkeeper Gloves'],
    ['ao bong da', 'Football Jerseys'],
    ['qua cau long', 'Shuttlecocks'],
    ['vot cau long', 'Badminton Rackets'],
    ['luoi cau long', 'Badminton Nets'],
    ['bong ro', 'Basketballs'],
    ['vong ro', 'Basketball Hoops'],
    ['bang ro', 'Basketball Backboards'],
    ['vot tennis', 'Tennis Rackets'],
    ['bong tennis', 'Tennis Balls'],
    ['tui tennis', 'Tennis Bags'],
    ['ta tay', 'Dumbbells'],
    ['ta don', 'Barbells'],
    ['tham tap', 'Workout Mats'],
    ['day khang luc', 'Resistance Bands'],
    ['giay', 'Shoes'],
    ['hello', 'Miscellaneous'],
    ['van phuc', 'Other Sports'],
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

export function getCategoryLabel(name, fallback = 'Other Sports') {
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
        if (parentLabel === 'Football') return 'Football Match Balls';
        if (parentLabel === 'Basketball') return 'Basketballs';
        if (parentLabel === 'Tennis') return 'Tennis Balls';
        return 'Sports Balls';
    }

    if (hasNonEnglishCharacters(name)) {
        return `Other ${getCategoryLabel(parentName)} Gear`;
    }
    return name;
}
