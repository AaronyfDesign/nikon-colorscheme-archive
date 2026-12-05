import { useMemo, useState } from 'react';
import { BookOpen, ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { ArchiveLayout, RecipeCard } from '../components/ArchiveLayout.jsx';
import { archive, sceneOptions } from '../lib/archive.js';

const PAGE_SIZE = 24;
const toneOptions = [
  { value: 'sat:-1', label: '低饱和度' },
  { value: 'sat:0', label: '饱和度适中' },
  { value: 'sat:1', label: '高饱和度' },
  { value: 'contrast:-1', label: '低对比度' },
  { value: 'contrast:0', label: '对比度适中' },
  { value: 'contrast:1', label: '高对比度' },
];

function FilterSelect({ label, value, onChange, children }) {
  return (
    <label className="filter-select">
      <span>{label}</span>
      <div>
        <select value={value} onChange={(event) => onChange(event.target.value)}>{children}</select>
        <ChevronDown size={15} aria-hidden="true" />
      </div>
    </label>
  );
}

export default function Index() {
  const { meta, recipes } = archive;
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [scene, setScene] = useState('all');
  const [tone, setTone] = useState('all');
  const [evidence, setEvidence] = useState('all');
  const [sort, setSort] = useState('latest');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const scenes = useMemo(() => sceneOptions(recipes), [recipes]);

  const update = (setter) => (value) => {
    setter(value);
    setVisible(PAGE_SIZE);
  };

  const filtered = useMemo(() => {
    const terms = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const result = recipes.filter((recipe) => {
      const haystack = [
        recipe.name, recipe.fullName, recipe.creator, recipe.description,
        recipe.categoryName, recipe.selectionHint, ...(recipe.searchAliases || []),
        ...(recipe.subTags || []), ...(recipe.sceneTags || []),
      ].join(' ').toLocaleLowerCase();
      if (!terms.every((term) => haystack.includes(term))) return false;
      if (category !== 'all' && recipe.category !== category) return false;
      if (scene !== 'all' && !(recipe.sceneTags || []).includes(scene)) return false;
      if (evidence !== 'all' && recipe.evidenceStatus !== evidence) return false;
      if (tone !== 'all') {
        const [axis, rawValue] = tone.split(':');
        const field = axis === 'sat' ? 'saturation' : 'contrast';
        if (recipe.axes?.[field]?.value !== Number(rawValue)) return false;
      }
      return true;
    });
    return [...result].sort((a, b) => sort === 'name'
      ? a.name.localeCompare(b.name, 'en')
      : new Date(b.publicDate) - new Date(a.publicDate));
  }, [recipes, query, category, scene, tone, evidence, sort]);

  const reset = () => {
    setQuery('');
    setCategory('all');
    setScene('all');
    setTone('all');
    setEvidence('all');
    setVisible(PAGE_SIZE);
  };
  const hasFilters = query || category !== 'all' || scene !== 'all' || tone !== 'all' || evidence !== 'all';

  return (
    <ArchiveLayout>
      <section className="archive-hero page-width">
        <div>
          <p className="eyebrow">NIKON IMAGING CLOUD / COLOR RECIPE ARCHIVE</p>
          <h1>创意色彩灵感库<span>看见参数背后的设计。</span></h1>
          <p className="hero-intro">把官方例图、创作者文字、公开参数与真实 NP3 文件放在同一视野里。这里不仅告诉你一款色彩方案“看起来如何”，也呈现它“具体调整了什么”。</p>
        </div>
        <div className="hero-stats" aria-label="档案统计">
          <div><strong>{meta.total}</strong><span>色彩方案</span></div>
          <div><strong>{meta.creators}</strong><span>参与创摄者</span></div>
          <div><strong>{meta.np3Matched}</strong><span>已匹配 NP3</span></div>
        </div>
      </section>

      <section className="catalog-section page-width" aria-label="色彩方案图库">
        <div className="catalog-heading">
          <div><BookOpen size={20} /><h2>全部色彩方案</h2></div>
          <span>{meta.snapshot}</span>
        </div>

        <div className="search-panel">
          <label className="search-field">
            <Search size={20} />
            <span className="sr-only">搜索色彩方案</span>
            <input
              type="search"
              value={query}
              onChange={(event) => update(setQuery)(event.target.value)}
              placeholder="搜索名称、作者、描述、别名或场景…"
            />
            {query && <button type="button" onClick={() => update(setQuery)('')} aria-label="清空搜索"><X size={17} /></button>}
          </label>
          <div className="search-note">支持组合关键词，例如「人像 低饱和」</div>
        </div>

        <p className="section-note">A–J 分类、场景与取向筛选为本站研究整理，并非尼康官方分类。</p>
        <div className="category-rail" aria-label="按创作动机分类，本站研究整理">
          <button className={category === 'all' ? 'selected' : ''} onClick={() => update(setCategory)('all')}>
            <span>全部</span><small>{recipes.length}</small>
          </button>
          {meta.taxonomy.map((item) => (
            <button key={item.id} className={category === item.id ? 'selected' : ''} onClick={() => update(setCategory)(item.id)}>
              <span><b>{item.id}</b>{item.name}</span>
              <small>{recipes.filter((recipe) => recipe.category === item.id).length}</small>
            </button>
          ))}
        </div>

        <div className="filter-panel">
          <div className="filter-panel-label"><SlidersHorizontal size={17} /><span>筛选方案</span></div>
          <div className="filter-grid">
            <FilterSelect label="拍摄场景" value={scene} onChange={update(setScene)}>
              <option value="all">全部场景</option>
              {scenes.map((item) => <option key={item} value={item}>{item}</option>)}
            </FilterSelect>
            <FilterSelect label="饱和度与对比度" value={tone} onChange={update(setTone)}>
              <option value="all">全部取向</option>
              {toneOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </FilterSelect>
            <FilterSelect label="NP3 证据状态" value={evidence} onChange={update(setEvidence)}>
              <option value="all">全部状态</option>
              <option value="matched">参数一致 · {meta.np3Consistent}</option>
              <option value="review">参数待核 · {meta.np3Review}</option>
              <option value="missing">暂无 NP3 · {meta.np3Missing}</option>
            </FilterSelect>
            <FilterSelect label="排列方式" value={sort} onChange={update(setSort)}>
              <option value="latest">最新发布</option>
              <option value="name">名称 A–Z</option>
            </FilterSelect>
          </div>
        </div>

        <div className="result-bar" aria-live="polite">
          <p>找到 <strong>{filtered.length}</strong> 款方案{hasFilters && <span> · 已应用筛选</span>}</p>
          {hasFilters && <button onClick={reset}><X size={14} /> 清除全部筛选</button>}
        </div>

        {filtered.length > 0 ? (
          <>
            <div className="recipe-grid">
              {filtered.slice(0, visible).map((recipe, index) => <RecipeCard key={recipe.id} recipe={recipe} index={index} />)}
            </div>
            <div className="load-more-wrap">
              <p>已显示 {Math.min(visible, filtered.length)} / {filtered.length} 款</p>
              {visible < filtered.length && (
                <button className="button button-secondary" onClick={() => setVisible((count) => count + PAGE_SIZE)}>加载更多方案</button>
              )}
            </div>
          </>
        ) : (
          <div className="empty-state">
            <Search size={30} />
            <h3>没有符合条件的色彩方案</h3>
            <p>试试减少关键词，或清除部分筛选条件。</p>
            <button className="button button-primary" onClick={reset}>重置筛选</button>
          </div>
        )}
      </section>

      <section className="method-section page-width" id="method">
        <div className="section-heading">
          <p className="eyebrow">EVIDENCE, NOT IMPRESSION</p>
          <h2>从视觉印象，回到可核查的调整</h2>
        </div>
        <div className="method-grid">
          <article><span>01</span><h3>公开页面</h3><p>保留官方例图、作者说明、推荐场景与网页公开的优化校准参数，不用二手转述替代原文。</p></article>
          <article><span>02</span><h3>真实 NP3</h3><p>解析基础影调、颜色混合器（Color Blender）、颜色分级（Color Grading）与自定义色调曲线，呈现文件中真正存储的调整。</p></article>
          <article><span>03</span><h3>证据边界</h3><p>{meta.np3Consistent} 款基础参数一致，{meta.np3Review} 款保留差异待核，{meta.np3Missing} 款明确标记缺失；不混用来源，也不把定性描述当作统一实测。</p></article>
        </div>
      </section>
    </ArchiveLayout>
  );
}
