import Pic from './Pic.jsx';

// Dải đầu trang: mỗi khu vực mang một màu trong logo, mép dưới gợn sóng như nét bộ não của logo.
export default function PageHeader({ tone = 'blue', title, children, pics = [], width }) {
  return (
    <header className={`page-header tone-${tone}`}>
      <div className="page-header-inner" style={width ? { maxWidth: width } : undefined}>
        <div className="page-header-text">
          <h1>{title}</h1>
          {children && <p>{children}</p>}
        </div>
        {pics.length > 0 && (
          <div className="page-header-pics" aria-hidden="true">
            {pics.map((p) => <Pic key={p} char={p} size={92} />)}
          </div>
        )}
      </div>
    </header>
  );
}
