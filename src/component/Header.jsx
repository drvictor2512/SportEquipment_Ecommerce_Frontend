import "./Header.css"

export default function Header() {
  return (
    <header className="header">

      {/* Main header */}
      <div className="header-main">

        <a href="/" className="logo">
          <span className="logo-mark">...</span>
          <span>APEXSPORT</span>
        </a>

        <div className="search-container">
          <span className="search-icon">⌕</span>
          <input
            type="text"
            placeholder="Search technical gear, footwear, carbon apparel..."
          />
        </div>

        <nav className="main-nav">
          <a href="/products">Products</a>
          <a href="/categories">Categories</a>
          <a href="/orders">My Orders</a>
          <a href="/reviews">My Reviews</a>
        </nav>

        <button className="icon-button wishlist">
          ♡
        </button>

        <button className="icon-button cart">
          🛍
          <span className="cart-badge">3</span>
        </button>

        <div className="profile">
          <button className="profile-button">
            <img src="/avatar.jpg" alt="Profile" />
            <span>⌄</span>
          </button>

          {/* Dropdown sau này */}
        </div>

      </div>

      {/* Category navigation */}
      <nav className="category-nav">
        <a href="/running">Running</a>
        <a href="/training">Training</a>
        <a href="/basketball">Basketball</a>
        <a href="/outdoor">Outdoor</a>
        <a href="/footwear">Footwear</a>
        <a href="/apparel">Apparel</a>
      </nav>

    </header>
  );
}