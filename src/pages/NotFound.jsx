import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ArchiveLayout } from '../components/ArchiveLayout.jsx';

export default function NotFound() {
  return (
    <ArchiveLayout>
      <div className="not-found page-width">
        <p className="eyebrow">404 / ARCHIVE</p>
        <h1>没有找到这个方案</h1>
        <p>链接可能已失效，或该方案尚未进入本站档案。</p>
        <Link to="/" className="button button-primary"><ArrowLeft size={16} /> 返回方案图库</Link>
      </div>
    </ArchiveLayout>
  );
}
