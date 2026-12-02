import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('ارسال شد:', formData);
    alert('پیام شما با موفقیت ارسال شد!');
    setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
  };

  return (
    <div className="min-h-screen bg-black mt-30" dir="rtl">
      {/* دایره‌های نورانی پس‌زمینه */}
      <div className="fixed top-0 -left-40 w-[500px] h-[500px] bg-white/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed bottom-0 -right-40 w-[500px] h-[500px] bg-white/[0.02] rounded-full blur-[120px] pointer-events-none" />

      {/* بنر بالای صفحه */}
      <div className="relative h-64 md:h-72 overflow-hidden">
        {/* پس‌زمینه شیشه‌ای تیره */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/[0.05] via-white/[0.02] to-transparent" />
        <div className="absolute inset-0 bg-black/40" />
        
        {/* خط تزیینی بالا */}
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        
        <div className="relative z-10 flex flex-col items-center justify-center h-full text-white px-4">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extralight mb-2 tracking-tight">
            تماس با ما
          </h1>
          <p className="text-lg text-white/50 font-light tracking-wide">
            پل ارتباطی شما با رخش خودرو پارس
          </p>
        </div>

        {/* خط تزیینی پایین */}
        <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      </div>

      {/* دکمه بازگشت به خانه */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 text-right">
        <Link
          to="/"
          className="group inline-flex items-center gap-2 px-5 py-2.5 bg-white/[0.06] backdrop-blur-md border border-white/[0.12] rounded-xl hover:bg-white/[0.12] hover:border-white/30 transition-all duration-300 text-white/70 hover:text-white"
        >
          <span className="font-light text-sm">بازگشت به خانه</span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4 transition-transform group-hover:translate-x-1"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>

      {/* کارت‌های اطلاعات تماس */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {/* کارت آدرس */}
          <div className="group relative rounded-3xl p-8 bg-white/[0.03] backdrop-blur-2xl border border-white/[0.06] shadow-[0_8px_32px_rgba(0,0,0,0.4)] hover:bg-white/[0.06] hover:border-white/[0.15] transition-all duration-700 text-center overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            <div className="w-16 h-16 bg-white/[0.08] backdrop-blur-md rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:bg-white/[0.15] transition-all duration-500 border border-white/[0.1]">
              <svg
                className="w-8 h-8 text-white/60 group-hover:text-white/90 transition-colors"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-light text-white mb-3 tracking-wide">آدرس</h2>
            <p className="text-white/40 font-light leading-relaxed text-sm">
              خیابان ولنجک، خیابان پانزدهم شرقی، پلاک ۱۴، ساختمان اداری مرکز خرید گالریا، طبقه اول و چهارم اداری
            </p>
          </div>

          {/* کارت تلفن */}
          <div className="group relative rounded-3xl p-8 bg-white/[0.03] backdrop-blur-2xl border border-white/[0.06] shadow-[0_8px_32px_rgba(0,0,0,0.4)] hover:bg-white/[0.06] hover:border-white/[0.15] transition-all duration-700 text-center overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            <div className="w-16 h-16 bg-white/[0.08] backdrop-blur-md rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:bg-white/[0.15] transition-all duration-500 border border-white/[0.1]">
              <svg
                className="w-8 h-8 text-white/60 group-hover:text-white/90 transition-colors"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-light text-white mb-3 tracking-wide">تلفن</h2>
            <div className="space-y-1.5">
              <a href="tel:02122413000" className="block text-white/60 hover:text-white/90 font-light transition-colors text-lg tracking-wider">
                ۰۲۱-۲۲۴۱۳۰۰۰
              </a>
              <a href="tel:02122412525" className="block text-white/40 hover:text-white/70 font-light transition-colors text-sm">
                ۰۲۱-۲۲۴۱۲۵۲۵
              </a>
              <a href="tel:02122412626" className="block text-white/40 hover:text-white/70 font-light transition-colors text-sm">
                ۰۲۱-۲۲۴۱۲۶۲۶
              </a>
            </div>
            <p className="text-white/20 text-xs mt-4 font-light">شنبه تا چهارشنبه، ۹ صبح تا ۵ عصر</p>
          </div>

          {/* کارت ایمیل */}
          <div className="group relative rounded-3xl p-8 bg-white/[0.03] backdrop-blur-2xl border border-white/[0.06] shadow-[0_8px_32px_rgba(0,0,0,0.4)] hover:bg-white/[0.06] hover:border-white/[0.15] transition-all duration-700 text-center overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            <div className="w-16 h-16 bg-white/[0.08] backdrop-blur-md rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:bg-white/[0.15] transition-all duration-500 border border-white/[0.1]">
              <svg
                className="w-8 h-8 text-white/60 group-hover:text-white/90 transition-colors"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-light text-white mb-3 tracking-wide">پست الکترونیکی</h2>
            <a href="mailto:info@rakhshkhodropas.ir" className="block text-white/60 hover:text-white/90 font-light transition-colors">
              info@rakhshkhodropars.ir
            </a>
            <p className="text-white/20 text-xs mt-4 font-light">معمولاً در کمتر از ۲۴ ساعت پاسخ می‌دهیم</p>
          </div>
        </div>

        {/* نقشه */}
        <div className="mt-12 rounded-3xl p-6 md:p-8 bg-white/[0.03] backdrop-blur-2xl border border-white/[0.06] shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
          <h2 className="text-2xl font-extralight text-white mb-6 pb-4 border-b border-white/10">
            موقعیت ما روی نقشه
          </h2>
          <div className="h-80 rounded-xl overflow-hidden border border-white/[0.08]">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1143.9882963265932!2d51.40594438152161!3d35.807603703814536!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3f8e089e21ffb709%3A0xc73e55234b1b3950!2sGalleria%20Center!5e0!3m2!1sen!2s!4v1781630471544!5m2!1sen!2s"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              title="نقشه موقعیت"
              className="grayscale opacity-80 hover:grayscale-0 hover:opacity-100 transition-all duration-700"
            ></iframe>
          </div>
        </div>

        {/* فرم تماس */}
        <div className="mt-12 max-w-4xl mx-auto rounded-3xl p-8 md:p-12 bg-white/[0.03] backdrop-blur-2xl border border-white/[0.06] shadow-[0_8px_32px_rgba(0,0,0,0.4)] relative overflow-hidden">
          {/* نوار تزیینی */}
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          
          {/* دایره نورانی */}
          <div className="absolute -top-20 -right-20 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10">
            <div className="text-right mb-10">
              <h2 className="text-3xl md:text-4xl font-extralight text-white mb-3 tracking-tight">
                فرم تماس
              </h2>
              <p className="text-white/30 font-light">
                اگر سوال یا نظری دارید، خوشحال می‌شیم ازتون بشنویم.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8 text-right">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-white/50 font-light text-sm mb-2" htmlFor="name">
                    نام کامل <span className="text-white/30">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-5 py-3.5 bg-white/[0.04] backdrop-blur-sm border border-white/[0.1] rounded-xl focus:ring-1 focus:ring-white/20 focus:border-white/30 outline-none transition-all duration-300 placeholder-white/15 text-white text-right font-light hover:border-white/20"
                    placeholder="نام خود را وارد کنید"
                    required
                  />
                </div>
                <div>
                  <label className="block text-white/50 font-light text-sm mb-2" htmlFor="email">
                    ایمیل <span className="text-white/30">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-5 py-3.5 bg-white/[0.04] backdrop-blur-sm border border-white/[0.1] rounded-xl focus:ring-1 focus:ring-white/20 focus:border-white/30 outline-none transition-all duration-300 placeholder-white/15 text-white text-right font-light hover:border-white/20"
                    placeholder="example@email.com"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-white/50 font-light text-sm mb-2" htmlFor="phone">
                    شماره تماس
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-5 py-3.5 bg-white/[0.04] backdrop-blur-sm border border-white/[0.1] rounded-xl focus:ring-1 focus:ring-white/20 focus:border-white/30 outline-none transition-all duration-300 placeholder-white/15 text-white text-right font-light hover:border-white/20"
                    placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                  />
                </div>
                <div>
                  <label className="block text-white/50 font-light text-sm mb-2" htmlFor="subject">
                    موضوع <span className="text-white/30">*</span>
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    className="w-full px-5 py-3.5 bg-white/[0.04] backdrop-blur-sm border border-white/[0.1] rounded-xl focus:ring-1 focus:ring-white/20 focus:border-white/30 outline-none transition-all duration-300 placeholder-white/15 text-white text-right font-light hover:border-white/20"
                    placeholder="موضوع پیام"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-white/50 font-light text-sm mb-2" htmlFor="message">
                  پیام <span className="text-white/30">*</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows="6"
                  className="w-full px-5 py-3.5 bg-white/[0.04] backdrop-blur-sm border border-white/[0.1] rounded-xl focus:ring-1 focus:ring-white/20 focus:border-white/30 outline-none transition-all duration-300 placeholder-white/15 text-white text-right font-light resize-none hover:border-white/20"
                  placeholder="پیام خود را اینجا بنویسید..."
                  required
                ></textarea>
              </div>

              <div className="text-left">
                <button
                  type="submit"
                  className="w-full md:w-auto px-10 py-4 bg-white/10 backdrop-blur-md text-white font-light rounded-xl hover:bg-white/20 transition-all duration-300 border border-white/20 hover:border-white/40 focus:outline-none focus:ring-1 focus:ring-white/30 shadow-[0_4px_24px_rgba(0,0,0,0.3)] active:scale-[0.98]"
                >
                  ارسال پیام
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;