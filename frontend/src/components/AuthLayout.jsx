export default function AuthLayout({ children }) {
  return (
    <div className="auth">
      <div className="auth-art">
        <h2>Mỗi ngày một chút, bé giỏi tư duy hơn</h2>
        <img src="/banner-hero.jpg" alt="Hai bạn nhỏ học cùng IQAZ Kids" />
      </div>
      <main className="auth-form">
        <div>{children}</div>
      </main>
    </div>
  );
}
