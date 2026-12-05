import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Camera, Check, Download, ExternalLink, FileQuestion, Focus, Info } from 'lucide-react';
import { ArchiveLayout, EvidenceBadge } from '../components/ArchiveLayout.jsx';
import { archive, evidenceMeta, formatDate } from '../lib/archive.js';
import { ColorBlenderTable, ColorGrading, ParameterComparison, ToneCurve } from '../components/RecipeAnalysis.jsx';

const extraLabels = {
  quickSharp: '快速锐化', effectLevel: '效果级别', brightness: '亮度', hue: '色相',
  filterEffect: '滤镜效果', toning: '调色', toningSaturation: '调色饱和度',
};

function ExifPanel({ exif }) {
  const items = [
    ['快门速度', exif.exposureTime ? `${exif.exposureTime} 秒` : null],
    ['光圈', exif.fNumber ? `f/${exif.fNumber}` : null],
    ['焦距', exif.focalLength], ['ISO 感光度', exif.iso], ['曝光补偿', exif.exposureBiasValue ? `${exif.exposureBiasValue} EV` : null],
    ['白平衡', exif.whiteBalance], ['对焦模式', exif.focusMode], ['动态 D-Lighting', exif.activeDLighting],
  ].filter(([, value]) => value !== null && value !== undefined && value !== '');
  return (
    <div className="exif-panel">
      <div className="gear-row">
        <div><Camera size={30} /><span><small>照相机</small><strong>{exif.model || '未公开'}</strong></span></div>
        <div><Focus size={30} /><span><small>镜头</small><strong>{exif.lensModel || '未公开'}</strong></span></div>
      </div>
      <dl>{items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </div>
  );
}

export default function RecipeDetail() {
  const { id } = useParams();
  const [tab, setTab] = useState('parameters');
  const index = archive.recipes.findIndex((item) => item.id === id);
  const recipe = archive.recipes[index];
  if (!recipe) return (
    <ArchiveLayout><div className="not-found page-width"><h1>没有找到这个色彩方案</h1><Link to="/" className="button button-primary"><ArrowLeft size={16} /> 返回图库</Link></div></ArchiveLayout>
  );
  const previous = archive.recipes[index - 1];
  const next = archive.recipes[index + 1];
  const status = evidenceMeta[recipe.evidenceStatus];
  const np3 = recipe.np3;
  const extraParams = Object.entries(extraLabels).filter(([key]) => recipe.publicParams[key] !== undefined);
  const tabs = [
    { id: 'parameters', label: '基础参数对照' },
    { id: 'blender', label: '颜色混合器' },
    { id: 'grading', label: '颜色分级' },
    { id: 'curve', label: '色调曲线' },
  ];

  return (
    <ArchiveLayout>
      <article className="detail-page page-width">
        <div className="detail-topline">
          <Link to="/" className="back-link"><ArrowLeft size={15} /> 返回创意色彩灵感库</Link>
          <span>{recipe.category} / {recipe.categoryName}</span>
        </div>

        <div className="detail-image-frame">
          <div className="detail-image-wrap">
            <img src={recipe.image} alt={`${recipe.fullName} 官方例图，完整画幅`} />
          </div>
          <div className="image-caption"><span>官方例图 · 完整画幅</span><span>{recipe.exif.model}{recipe.exif.lensModel ? ` · ${recipe.exif.lensModel}` : ''}</span></div>
        </div>

        <header className="detail-heading">
          <div>
            <p className="eyebrow">COLOR RECIPE / {recipe.publicDate?.slice(0, 4)}</p>
            <h1>{recipe.name}<span>by {recipe.creator}</span></h1>
            <p className="creator-position">{recipe.creatorPosition}</p>
          </div>
          <div className="detail-release"><span>发布日期</span><strong>{formatDate(recipe.publicDate)}</strong></div>
        </header>

        <div className="detail-actions">
          <EvidenceBadge status={recipe.evidenceStatus} verbose />
          <span className="evidence-description">{status.description}</span>
          <div>
            <a className="button button-secondary" href={recipe.sourceUrl} target="_blank" rel="noreferrer">官方页面 <ArrowUpRight size={15} /></a>
            {np3 ? (
              <><a className="button button-primary" href={np3.downloadUrl} target="_blank" rel="noreferrer"><Download size={16} /> 下载 NP3</a><a className="icon-button" href={np3.sourceUrl} target="_blank" rel="noreferrer" aria-label="在 GitHub 查看 NP3 文件"><ExternalLink size={17} /></a></>
            ) : <span className="button button-disabled"><FileQuestion size={16} /> 暂无 NP3</span>}
          </div>
        </div>

        <ExifPanel exif={recipe.exif} />

        <section className="detail-section narrative-section">
          <div className="detail-section-title"><span>01</span><h2>创作者的说明</h2></div>
          <div className="narrative-content">
            <p className="author-description">{recipe.description}</p>
            <div className="design-notes">
              <div><span>设计目标</span><p>{recipe.design}</p></div>
              <div><span>推荐使用</span><p>{recipe.selectionHint || recipe.boundary}</p></div>
              <div><span>保护对象与边界</span><p>{recipe.protect}<br />{recipe.boundary}</p></div>
            </div>
            <div className="detail-tags">{(recipe.subTags || []).map((tag) => <span key={tag}>{tag}</span>)}{(recipe.sceneTags || []).map((tag) => <span key={`scene-${tag}`}>{tag}</span>)}</div>
          </div>
        </section>

        <section className="detail-section recipe-content-section">
          <div className="detail-section-title"><span>02</span><div><h2>色彩方案内容</h2><p>公开参数与真实文件各自保留，差异不合并。</p></div></div>
          <div className="recipe-content-main">
            <div className="picture-control-bar">
              <div><span>优化校准</span><strong>{recipe.publicParams.settingName || np3?.internalName || recipe.name}</strong></div>
              <div><span>原始优化校准</span><strong>{recipe.publicParams.baseName || '网页未公开'}</strong></div>
              <div><span>NP3 文件</span><strong>{np3?.fileName || '当前快照缺失'}</strong></div>
            </div>
            <div className="analysis-tabs" role="tablist" aria-label="NP3 参数视图">
              {tabs.map((item) => <button key={item.id} role="tab" aria-selected={tab === item.id} className={tab === item.id ? 'active' : ''} onClick={() => setTab(item.id)}>{item.label}</button>)}
            </div>
            <div className="analysis-panel" role="tabpanel">
              {tab === 'parameters' && <ParameterComparison recipe={recipe} />}
              {tab === 'blender' && <ColorBlenderTable blender={np3?.colorBlender} />}
              {tab === 'grading' && <ColorGrading grading={np3?.colorGrading} />}
              {tab === 'curve' && <ToneCurve curve={np3?.toneCurve} />}
            </div>
            {extraParams.length > 0 && (
              <div className="extra-params"><h3>其他网页公开项目</h3><dl>{extraParams.map(([key, label]) => <div key={key}><dt>{label}</dt><dd>{recipe.publicParams[key]}</dd></div>)}</dl><p>这些项目没有纳入同名基础字段一致性判断。</p></div>
            )}
            <div className={`evidence-explainer evidence-box-${recipe.evidenceStatus}`}>
              {recipe.evidenceStatus === 'matched' ? <Check size={20} /> : <Info size={20} />}
              <div><strong>{status.label}</strong><p>{status.description}。NP3 高级调整为文件解析结果；作者文字中的色彩与明暗描述仅作定性参考，不代表统一 RAW 实测。</p>{np3 && <small>SHA-256 · {np3.sha256}</small>}</div>
            </div>
          </div>
        </section>

        <nav className="previous-next" aria-label="浏览相邻方案">
          {previous ? <Link to={`/recipe/${previous.id}`}><ArrowLeft size={18} /><span><small>上一款</small><strong>{previous.name}</strong></span></Link> : <span />}
          {next && <Link to={`/recipe/${next.id}`} className="next"><span><small>下一款</small><strong>{next.name}</strong></span><ArrowRight size={18} /></Link>}
        </nav>
      </article>
    </ArchiveLayout>
  );
}
