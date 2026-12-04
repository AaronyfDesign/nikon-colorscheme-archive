import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Aperture, ArrowUpRight, Database, Folder } from 'lucide-react';
import { archive, evidenceMeta } from '../lib/archive.js';
import ViewportImage from './ViewportImage.jsx';

export function ArchiveLayout({ children }) {
  const location = useLocation();
  const { pathname } = location;
  useEffect(() => {
    if (location.state?.scrollTo) {
      requestAnimationFrame(() => document.getElementById(location.state.scrollTo)?.scrollIntoView({ behavior: 'smooth' }));
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [pathname, location.state]);

  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="brand" aria-label="返回色彩方案档案首页">
            <span className="brand-mark"><Folder size={16} strokeWidth={2.4} /></span>
            <span>云创色彩方案</span>
            <span className="brand-divider" />
            <span className="brand-sub">研究档案</span>
          </Link>
          <nav className="header-nav" aria-label="主导航">
            <Link to="/" className={pathname === '/' ? 'active' : ''}>方案图库</Link>
            <Link to="/" state={{ scrollTo: 'method' }}>研究方法</Link>
          </nav>
          <div className="header-proof"><Database size={15} /> {archive.meta.np3Matched || 0} 份真实 NP3</div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand"><Aperture size={20} /> 云创色彩方案 · 独立研究档案</div>
          <p>例图与作者文字来自尼康云创公开页面；NP3 来自公开仓库快照。本站不隶属于尼康。</p>
          <a href="https://imagingcloud.nikon.com.cn/" target="_blank" rel="noreferrer">访问尼康云创官网 <ArrowUpRight size={14} /></a>
        </div>
      </footer>
    </div>
  );
}

export function EvidenceBadge({ status, verbose = false }) {
  const meta = evidenceMeta[status] || evidenceMeta.missing;
  return <span className={`evidence-badge evidence-${status}`}>{verbose ? meta.label : meta.short}</span>;
}

export function RecipeCard({ recipe }) {
  return (
    <article className="recipe-card">
      <Link to={`/recipe/${recipe.id}`} className="recipe-card-link" aria-label={`查看 ${recipe.fullName}`}>
        <div className="recipe-image-wrap">
          <ViewportImage src={recipe.thumbnail} alt={`${recipe.fullName} 官方例图`} />
          <span className="image-open">查看方案 <ArrowUpRight size={15} /></span>
        </div>
        <div className="recipe-card-body">
          <div className="recipe-card-topline">
            <span>{recipe.category} / {recipe.categoryName}</span>
            <EvidenceBadge status={recipe.evidenceStatus} />
          </div>
          <h3>{recipe.name}</h3>
          <p className="recipe-creator">by {recipe.creator}</p>
          <p className="recipe-description">{recipe.description}</p>
          <div className="recipe-tags">{(recipe.sceneTags || []).slice(0, 3).map((tag) => <span key={tag}>{tag}</span>)}</div>
        </div>
      </Link>
    </article>
  );
}
