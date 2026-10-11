export default function Footer() {
  return (
    <footer className="bg-white py-[50px] px-[8%] pb-[25px] border border-[#f0f0f0] text-[#343846]">
      
      {/* Footer columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] gap-[35px] lg:gap-[50px] pb-[45px]">

        {/* Brand */}
        <div className="flex flex-col gap-3">
          <h3 className="text-[#142033] text-lg font-bold mb-2.5">
            APEXSPORT
          </h3>

          <p className="leading-[1.6] max-w-[250px]">
            Your trusted destination for quality sportswear, footwear,
            and equipment. Built to keep you comfortable, confident,
            and ready to perform at your best.
          </p>

          <div className="inline-flex mt-2 items-center gap-[7px] text-[#16a34a] text-[13px] font-semibold border border-[#16a34a] rounded-[20px] bg-[#9bebb8] px-[5px] py-[5px] w-fit">
            <span className="w-[7px] h-[7px] bg-[#16a34a] rounded-full" />
            Certified Performance
          </div>
        </div>

        {/* Customer Service */}
        <div className="flex flex-col gap-3">
          <h3 className="text-lg font-bold mb-2.5">
            Customer Service
          </h3>

          <a
            href="#"
            className="no-underline hover:text-[#142033] transition-colors duration-200"
          >
            Order Tracking & Logistics
          </a>

          <a
            href="#"
            className="no-underline hover:text-[#142033] transition-colors duration-200"
          >
            Returns & 30-Day Exchange
          </a>

          <a
            href="#"
            className="no-underline hover:text-[#142033] transition-colors duration-200"
          >
            Size & Dimension Guide
          </a>

          <a
            href="#"
            className="no-underline hover:text-[#142033] transition-colors duration-200"
          >
            Contact Support 24/7
          </a>
        </div>

        {/* Warranty */}
        <div className="flex flex-col gap-3">
          <h3 className="text-lg font-bold mb-2.5">
            Warranty & Assurance
          </h3>

          <p className="leading-[1.6] max-w-[250px]">
            Official 12-Month Structural Guarantee on all Composite
            running gear and footwears
          </p>

          <div className="mt-2.5 flex flex-col gap-[6px] text-[13px]">
            <div className="flex items-center gap-[7px]">
              <span className="text-[#16a34a] font-bold text-[15px]">
                ✓
              </span>
              100% Authentic Guaranteed
            </div>

            <div className="flex items-center gap-[7px]">
              <span className="text-[#16a34a] font-bold text-[15px]">
                ✓
              </span>
              Seamless Warranty Claims
            </div>
          </div>
        </div>

        {/* Payment */}
        <div className="flex flex-col gap-3">
          <h3 className="text-lg font-bold mb-2.5">
            Payment Methods
          </h3>

          <p className="leading-[1.6] max-w-[250px]">
            Classified and encrypted transactions supported nationwide
          </p>

          <div className="flex flex-col gap-2.5">
            <span className="bg-[rgb(212,238,255)] text-[#111] font-semibold px-2.5 py-1.5 rounded w-fit text-base">
              VNPay QR
            </span>

            <span className="bg-[rgb(212,238,255)] text-[#111] font-semibold px-2.5 py-1.5 rounded w-fit text-base">
              COD (Cash on Delivery)
            </span>

            <span className="bg-[rgb(212,238,255)] text-[#111] font-semibold px-2.5 py-1.5 rounded w-fit text-base">
              Visa / Mastercard
            </span>
          </div>
        </div>

      </div>

      {/* Footer bottom */}
      <div className="border-t border-[#333] pt-[25px] mt-2.5 flex flex-col md:flex-row md:justify-between md:items-center gap-[30px]">

        <div className="text-sm">
          © 2025 ApexSport, All Rights Reserved
        </div>

        <div className="flex flex-wrap gap-[15px] md:gap-[30px]">
          <a
            href="#"
            className="no-underline text-sm hover:text-[#142033]"
          >
            Privacy Policy
          </a>

          <a
            href="#"
            className="no-underline text-sm hover:text-[#142033]"
          >
            Terms of Service
          </a>

          <a
            href="#"
            className="no-underline text-sm hover:text-[#142033]"
          >
            Security Standards
          </a>
        </div>

      </div>

    </footer>
  );
}