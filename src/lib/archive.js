const source = window.__NIKON_ARCHIVE__ || {
  meta: { title: '尼康云创色彩方案档案', total: 0, creators: 0, taxonomy: [] },
  recipes: [],
};

const baseUrl = import.meta.env.BASE_URL;

export const archive = {
  ...source,
  recipes: source.recipes.map((recipe) => ({
    ...recipe,
    image: `${baseUrl}images/${recipe.id.toLowerCase()}.jpg`,
    thumbnail: `${baseUrl}thumbs/${recipe.id.toLowerCase()}.webp`,
  })),
};

export const evidenceMeta = {
  matched: { label: '参数一致', short: '一致', description: '网页公开基础参数与 NP3 解析值一致' },
  review: { label: '参数待核', short: '待核', description: '公开参数与当前 NP3 存在差异，保留双方数据供核查' },
  missing: { label: '暂无 NP3', short: '缺失', description: '当前 NP3 仓库快照中暂未找到对应文件' },
};

export function formatDate(value) {
  if (!value) return '未公开';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

export function formatNumber(value, digits = 2) {
  if (value === null || value === undefined) return '—';
  if (typeof value !== 'number') return String(value);
  if (Number.isInteger(value)) return String(value);
  return value.toFixed(digits).replace(/0+$/, '').replace(/\.$/, '');
}

export function displaySigned(value) {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'number' && value > 0) return `+${formatNumber(value)}`;
  return typeof value === 'number' ? formatNumber(value) : String(value);
}

export function sceneOptions(recipes) {
  return [...new Set(recipes.flatMap((recipe) => recipe.sceneTags || []))]
    .sort((a, b) => a.localeCompare(b, 'zh-CN'));
}
