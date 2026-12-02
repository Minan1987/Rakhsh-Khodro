import React from 'react';
import { Link } from 'react-router-dom';
import { assets } from '../assets/data';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    company: [
      { label: 'درباره ما', to: '/about' },
      { label: 'محصولات', to: '/listing' },
      { label: 'نمایندگی‌ها', to: '/dealerships' },
      { label: 'خانه', to: '/' },
      { label: 'وبلاگ', to: '/blog' },
      { label: 'تماس با ما', to: '/contact' },
    ],
  };

  const socialLinks = [
    {
      label: 'Instagram',
      href: 'https://www.instagram.com/rakhshkhodropars/',
      path: (
        <path d="M7.75 2A5.75 5.75 0 002 7.75v8.5A5.75 5.75 0 007.75 22h8.5A5.75 5.75 0 0022 16.25v-8.5A5.75 5.75 0 0016.25 2h-8.5zM4.5 7.75A3.25 3.25 0 017.75 4.5h8.5a3.25 3.25 0 013.25 3.25v8.5a3.25 3.25 0 01-3.25 3.25h-8.5a3.25 3.25 0 01-3.25-3.25v-8.5zm9.5 1a4 4 0 11-4 4 4 4 0 014-4zm0 1.5a2.5 2.5 0 102.5 2.5 2.5 2.5 0 00-2.5-2.5zm3.5-.75a.75.75 0 11.75-.75.75.75 0 01-.75.75z" />
      ),
    },
  ];

  return (
    <footer
      dir="rtl"
      className="relative pt-16 w-full bg-[#0a0a0a] overflow-hidden"
    >
      {/* خط گرادیانتی بالای فوتر */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/15 to-transparent" />

      {/* دایره‌های نورانی خیلی محو */}
      <div className="absolute top-0 -left-40 w-[400px] h-[400px] bg-white/[0.015] rounded-full blur-[120px] pointer-events-none" />

      <div className="absolute bottom-0 -right-40 w-[400px] h-[400px] bg-white/[0.01] rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* بخش اصلی فوتر */}
        <div className="flex flex-wrap justify-between gap-12 md:gap-6">
          {/* ستون اول — لوگو و توضیحات */}
          <div className="max-w-80">
            <Link
              to="/"
              aria-label="رخش خودرو پارس - صفحه اصلی"
              className="inline-block"
            >
              <img
                src={assets.logoImg}
                alt="رخش خودرو پارس"
                className="mb-4 w-30 md:w-30 brightness-0 invert opacity-80"
              />
            </Link>

            <p className="text-sm text-white/30 text-right font-light leading-relaxed">
              رخش خودرو جایی که اصالت، نوآوری و مسئولیت‌پذیری در مسیر
              ساختن آینده‌ای هوشمندتر و سبزتر به یکدیگر می‌رسند
            </p>

            {/* شبکه‌های اجتماعی */}
            <div className="flex items-center gap-4 mt-5">
              {socialLinks.map((social) => {
                const icon = (
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    {social.path}
                  </svg>
                );

                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="text-white/20 hover:text-white/70 transition-all duration-300 hover:scale-110"
                  >
                    {icon}
                  </a>
                );
              })}
            </div>
          </div>

          {/* ستون دوم — لینک‌های شرکت */}
          <div>
            <p className="text-lg text-white/60 font-light tracking-wide text-right mb-4">
              رخش خودرو پارس
            </p>

            <ul className="flex flex-col gap-3 text-sm text-right">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-white/30 hover:text-white/80 transition-colors duration-300 font-light"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ستون سوم — اینماد */}
          <div className="flex flex-col items-center">
            <p className="text-lg text-white/60 font-light tracking-wide text-right mb-4 w-full">
              نماد اعتماد
            </p>

            <a
              referrerPolicy="origin"
              target="_blank"
              href="https://trustseal.enamad.ir/?id=768477&Code=i4FgCByjnpgspx4sB2GnErEUltuJ48RC"
              rel="noopener noreferrer"
              aria-label="مشاهده نماد اعتماد الکترونیکی رخش خودرو پارس"
              className="inline-block hover:opacity-80 transition-opacity duration-300"
            >
              <img
                referrerPolicy="origin"
                src="https://trustseal.enamad.ir/logo.aspx?id=768477&Code=i4FgCByjnpgspx4sB2GnErEUltuJ48RC"
                alt="نماد اعتماد الکترونیکی رخش خودرو پارس"
                className="w-24 md:w-28 ml-4 sm:ml-0"
                style={{ cursor: 'pointer' }}
              />
            </a>
          </div>

          {/* ستون چهارم — خبرنامه */}
          <div className="max-w-80">
            <p className="text-lg text-white/60 font-light tracking-wide text-right mb-4">
              به روز بمانید
            </p>

            <p className="text-sm text-white/25 text-right font-light leading-relaxed">
              برای الهام و پیشنهادات ویژه در خبرنامه ما مشترک شوید.
            </p>

            {/* خبرنامه فعلاً فقط UI دارد */}
            <div className="flex items-center mt-5">
              <input
                type="email"
                aria-label="ایمیل برای عضویت در خبرنامه"
                className="bg-white/[0.04] backdrop-blur-sm border border-white/[0.1] rounded-r-xl h-10 px-4 outline-none text-right w-full text-white/60 placeholder-white/15 text-sm font-light focus:border-white/30 focus:ring-1 focus:ring-white/10 transition-all duration-300"
                placeholder="ایمیل شما"
              />

              <button
                type="button"
                aria-label="عضویت در خبرنامه"
                title="عضویت در خبرنامه به‌زودی فعال می‌شود"
                className="flex items-center justify-center bg-white/10 backdrop-blur-md border border-white/[0.1] border-r-0 h-10 w-10 rounded-l-xl hover:bg-white/20 transition-all duration-300 group"
              >
                <svg
                  className="w-4 h-4 text-white/60 group-hover:text-white transition-colors transform rotate-180"
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 12H5m14 0-4 4m4-4-4-4"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* خط جداکننده */}
        <hr className="border-white/[0.06] mt-10" />

        {/* نوار پایینی */}
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between py-6">
          <p className="text-white/20 text-sm font-light text-right">
            © {currentYear}{' '}

            <Link
              to="/"
              className="text-white/30 hover:text-white/60 transition-colors"
            >
              رخش خودرو پارس
            </Link>

            . تمامی حقوق محفوظ است.
          </p>

          <ul className="flex items-center gap-6 text-sm">
            {/* تا زمان ساخت صفحه واقعی، لینک جعلی نمی‌گذاریم */}
            <li>
              <span
                title="صفحه حریم خصوصی به‌زودی اضافه می‌شود"
                className="text-white/20 font-light cursor-default"
              >
                حریم خصوصی
              </span>
            </li>

            <li>
              <span
                title="صفحه قوانین به‌زودی اضافه می‌شود"
                className="text-white/20 font-light cursor-default"
              >
                قوانین
              </span>
            </li>

            <li>
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/20 hover:text-white/50 transition-colors duration-300 font-light"
              >
                نقشه سایت
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;