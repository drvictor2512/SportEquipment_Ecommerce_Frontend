import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-columns">

        <div className="footer-column">
          <h3 className="logo">APEXSPORT</h3>
          <p>
            Your trusted destination for quality sportswear, footwear, 
            and equipment. Built to keep you comfortable, confident, 
            and ready to perform at your best.
          </p>
            <div className="certified-badge">
                <span className="badge-dot"></span>
                Certified Performance
            </div>
        </div>

        <div className="footer-column">
          <h3>Customer Service</h3>
          <a href="#">Order Tracking & Logistics</a>
          <a href="#">Returns & 30-Day Exchange</a>
          <a href="#">Size & Dimension Guide</a>
          <a href="#">Contact Support 24/7</a>
        </div>

        <div className="footer-column">
          <h3>Warranty & Assurance</h3>
          <p>Official 12-Month Structural Guarantee on all Composite running gear and footwears</p>
          <div className="footer-benefits">
            <div>
                <span className="check-icon">✓</span>
                100% Authentic Guaranteed
            </div>

            <div>
                <span className="check-icon">✓</span>
                Seamless Warranty Claims
            </div>
          </div>
        </div>

        <div className="footer-column">
          <h3>Payment Methods</h3>
          <p>Classified and encrypted transactions supported nationwide</p>
          <div className="payment-methods">
            <span>VNPay QR</span>
            <span>COD (Cash on Delivery)</span>
            <span>Visa / Mastercard</span>
          </div>

        </div>

      </div>

      <div className="footer-bottom">
        <div className="copyright">
          © 2025 ApexSport, All Rights Reserved
        </div>

        <div className="footer-links">
          <a href="#">Privacy Policy</a>
          <a href="#">Terms of Service</a>
          <a href="#">Security Standards</a>
        </div>
      </div>
    </footer>
  );
}

