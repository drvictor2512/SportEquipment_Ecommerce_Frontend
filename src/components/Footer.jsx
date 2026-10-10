import React from 'react';

export default function Footer() {
    return (
        <footer className="bg-white border-t border-gray-200 mt-16 pt-12 pb-8 text-xs text-gray-600">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
                <div className="space-y-3">
                    <div className="font-extrabold text-base text-gray-900">APEXSPORT</div>
                    <p className="text-gray-500 leading-relaxed">Engineered athletic performance gear and high-altitude composite sportswear. Built for extreme precision.</p>
                    <div className="inline-block px-2.5 py-1 bg-emerald-50 text-emerald-700 font-bold text-[10px] rounded border border-emerald-200">• CERTIFIED PERFORMANCE</div>
                </div>
                <div>
                    <h4 className="font-bold text-gray-900 mb-3 text-sm">Customer Service</h4>
                    <ul className="space-y-2">
                        <li><a href="#" className="hover:underline">Order Tracking & Logistics</a></li>
                        <li><a href="#" className="hover:underline">Returns & 30-Day Exchange</a></li>
                        <li><a href="#" className="hover:underline">Size & Dimension Guide</a></li>
                        <li><a href="#" className="hover:underline">Contact Support 24/7</a></li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-bold text-gray-900 mb-3 text-sm">Warranty & Assurance</h4>
                    <ul className="space-y-2">
                        <li>Official 12-Month Structural Guarantee on all composite running gear and technical footwear.</li>
                        <li className="font-semibold text-gray-800">✓ 100% Authentic Guaranteed</li>
                        <li className="font-semibold text-gray-800">✓ Seamless Warranty Claims</li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-bold text-gray-900 mb-3 text-sm">Payment Methods</h4>
                    <p className="mb-3 text-gray-500">Fast and encrypted transactions supported nationwide.</p>
                    <div className="flex flex-wrap gap-2 mb-4">
                        <span className="px-2 py-1 bg-blue-50 text-blue-700 font-semibold rounded text-[11px]">VNPay QR</span>
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 font-semibold rounded text-[11px]">COD (Cash on Delivery)</span>
                        <span className="px-2 py-1 bg-blue-50 text-blue-800 font-semibold rounded text-[11px]">Visa / Master</span>
                    </div>
                    <p className="text-gray-400">Encrypted with 256-bit SSL Layer</p>
                </div>
            </div>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-gray-100 pt-6 flex flex-col md:flex-row justify-between text-gray-400 gap-4">
                <div>© 2025 ApexSport Technical Laboratories. All rights reserved.</div>
                <div className="flex gap-6">
                    <a href="#" className="hover:underline">Privacy Policy</a>
                    <a href="#" className="hover:underline">Terms of Service</a>
                    <a href="#" className="hover:underline">Security Standards</a>
                </div>
            </div>
        </footer>
    );
}