import { AlertTriangle, Check, Minus } from 'lucide-react';
import { createToneCurvePath } from '../lib/curve.js';
import { displaySigned, formatNumber } from '../lib/archive.js';

const publicRows = [
  { key: 'sharpening', np3Key: 'sharpening', label: '锐化' },
  { key: 'middleRangeSharp', np3Key: 'midRangeSharpening', label: '中等锐化' },
  { key: 'clarity', np3Key: 'clarity', label: '清晰度' },
  { key: 'contrast', np3Key: 'contrast', label: '对比度' },
  { key: 'highlight', np3Key: 'highlights', label: '亮部' },
  { key: 'shadow', np3Key: 'shadows', label: '阴影' },
  { key: 'whiteLevel', np3Key: 'whiteLevel', label: '白电平' },
  { key: 'blackLevel', np3Key: 'blackLevel', label: '黑电平' },
  { key: 'saturation', np3Key: 'saturation', label: '饱和度' },
];

const colorMeta = [
  ['red', '红色', '#d96a6a'], ['orange', '橙色', '#df9b5c'],
  ['yellow', '黄色', '#d7c965'], ['green', '绿色', '#72a77b'],
  ['cyan', '青色', '#65b5b4'], ['blue', '蓝色', '#6d8fc7'],
  ['purple', '紫色', '#a480b9'], ['magenta', '洋红', '#c8789e'],
];
const zoneMeta = [['shadows', '阴影'], ['midTone', '中间调'], ['highlights', '高光']];
const diffLabels = {
  sharpening: '锐化', middleRangeSharp: '中等锐化', midRangeSharpening: '中等锐化', clarity: '清晰度',
  contrast: '对比度', highlight: '亮部', highlights: '亮部', shadow: '阴影', shadows: '阴影', whiteLevel: '白电平',
  blackLevel: '黑电平', saturation: '饱和度', toneCurve: '色调曲线',
};

function publicValue(value) {
  if (value === 'gamma') return '自定义曲线';
  return displaySigned(value);
}

function actualValue(value, hasCurve) {
  return `${displaySigned(value)}${hasCurve ? ' · 曲线另存' : ''}`;
}

export function ParameterComparison({ recipe }) {
  const np3 = recipe.np3;
  if (!np3) return <div className="inline-empty">当前文件快照中没有可对照的 NP3，无法展示基础参数对照。</div>;
  return (
    <div className="parameter-table-wrap">
      <table className="parameter-table">
        <thead><tr><th>优化校准设定项目</th><th>网页公开值</th><th>NP3 解析值</th><th>核对</th></tr></thead>
        <tbody>
          {publicRows.filter((row) => recipe.publicParams[row.key] !== undefined).map((row) => {
            const difference = np3.differences?.find((item) => item.field === row.key || item.field === row.np3Key);
            const hasCurve = Boolean(np3.toneCurve) && ['contrast', 'highlights', 'shadows', 'whiteLevel', 'blackLevel'].includes(row.np3Key);
            return (
              <tr key={row.key} className={difference ? 'is-different' : ''}>
                <th>{row.label}</th>
                <td>{publicValue(recipe.publicParams[row.key])}</td>
                <td>{actualValue(np3.basic?.[row.np3Key], hasCurve)}</td>
                <td>{difference ? <span className="difference-mark"><AlertTriangle size={13} /> 待核</span> : <Check size={15} className="match-mark" aria-label="一致" />}</td>
              </tr>
            );
          })}
          {np3.basic?.grainAmount !== null && np3.basic?.grainAmount !== undefined && (
            <tr><th>颗粒量</th><td>网页未公开</td><td>{displaySigned(np3.basic.grainAmount)}</td><td><Minus size={14} /></td></tr>
          )}
          {np3.basic?.grainSize !== null && np3.basic?.grainSize !== undefined && (
            <tr><th>颗粒尺寸</th><td>网页未公开</td><td>{displaySigned(np3.basic.grainSize)}</td><td><Minus size={14} /></td></tr>
          )}
        </tbody>
      </table>
      {np3.differences?.length > 0 && (
        <div className="difference-note">
          <strong>发现 {np3.differences.length} 项基础参数差异</strong>
          <p>{np3.differences.map((item) => `${diffLabels[item.field] || item.field}：网页 ${item.public} / NP3 ${displaySigned(item.np3)}`).join('；')}。</p>
          <span>差异可能来自版本、地区或文件来源，当前不作原因断定。</span>
        </div>
      )}
    </div>
  );
}

export function ColorBlenderTable({ blender }) {
  if (!blender) return <div className="inline-empty">没有可解析的 Color Blender 数据。</div>;
  const hasAdjustments = Object.keys(blender).length > 0;
  return (
    <>
      {!hasAdjustments && <p className="section-note">此文件没有非零 Color Blender 调整，各通道保持默认值。</p>}
      <div className="blender-grid">
        {colorMeta.map(([key, label, color]) => {
          const values = blender[key] || { hue: 0, chroma: 0, brightness: 0 };
          const active = Boolean(blender[key]);
          return (
            <article className={`color-channel ${active ? 'is-active' : ''}`} key={key}>
              <div className="channel-name"><span style={{ backgroundColor: color }} /><h4>{label}</h4><small>{key.toUpperCase()}</small></div>
              <dl>
                <div><dt>色相</dt><dd>{displaySigned(values.hue)}</dd></div>
                <div><dt>色度</dt><dd>{displaySigned(values.chroma)}</dd></div>
                <div><dt>亮度</dt><dd>{displaySigned(values.brightness)}</dd></div>
              </dl>
            </article>
          );
        })}
      </div>
    </>
  );
}

export function ColorGrading({ grading }) {
  if (!grading) return <div className="inline-empty">没有可解析的 Color Grading 数据。</div>;
  return (
    <div className="grading-wrap">
      <div className="grading-zones">
        {zoneMeta.map(([key, label]) => {
          const zone = grading.zones?.[key] || {};
          return (
            <article key={key} className="grading-zone">
              <div className="grading-zone-heading">
                <span className="hue-dot" style={{ background: `hsl(${zone.hue || 0} 70% 58%)`, opacity: zone.chroma ? 1 : 0.2 }} />
                <h4>{label}</h4>
              </div>
              <dl>
                <div><dt>色相</dt><dd>{formatNumber(zone.hue)}°</dd></div>
                <div><dt>色度</dt><dd>{displaySigned(zone.chroma)}</dd></div>
                <div><dt>亮度</dt><dd>{displaySigned(zone.brightness)}</dd></div>
              </dl>
            </article>
          );
        })}
      </div>
      <div className="grading-balance"><span>混合 <b>{displaySigned(grading.blending)}</b></span><span>平衡 <b>{displaySigned(grading.balance)}</b></span></div>
    </div>
  );
}

export function ToneCurve({ curve }) {
  if (!curve?.points?.length) return <div className="inline-empty">此文件未使用自定义色调曲线，影调参数按基础滑块解读。</div>;
  const curvePath = createToneCurvePath(curve.points);
  return (
    <div className="curve-layout">
      <div className="curve-chart">
        <svg viewBox="0 0 255 255" role="img" aria-label="NP3 自定义色调曲线">
          {[0, 64, 128, 192, 255].map((position) => <g key={position}><line x1={position} y1="0" x2={position} y2="255" /><line x1="0" y1={position} x2="255" y2={position} /></g>)}
          <line className="curve-diagonal" x1="0" y1="255" x2="255" y2="0" />
          <path className="curve-line" d={curvePath} strokeLinecap="round" strokeLinejoin="round" />
          {curve.points.map((point, index) => <circle key={`${point.x}-${point.y}-${index}`} cx={point.x} cy={255 - point.y} r="3" />)}
        </svg>
        <div className="curve-axis"><span>输入 0</span><span>128</span><span>255</span></div>
      </div>
      <div className="curve-points">
        <h4>控制点 · 输入 → 输出</h4>
        {curve.points.map((point, index) => <div key={`${point.x}-${point.y}-${index}`}><span>{String(index + 1).padStart(2, '0')}</span><b>{point.x}</b><i>→</i><b>{point.y}</b></div>)}
        <p>横轴为原始影调输入，纵轴为曲线输出。控制点来自 NP3 文件，而非从例图反推。</p>
      </div>
    </div>
  );
}
