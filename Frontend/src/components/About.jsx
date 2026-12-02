import React from 'react'
import Title from './Title'
import { assets } from '../assets/data'

const About = () => {
  return (
    <section id="about-section" className='max-padd-container py-16 xl:py-28 pt-36 mb-24' dir="rtl">
      {/* CONTAINER */}
      <div className='flex items-center flex-col lg:flex-row gap-16'>
        {/* INFO - LEFT SIDE */}
        <div className='flex-[5]'>
          <div>
            <Title 
              title1={"کمپانی مورد اعتماد شما"}
              title2={"درباره رخش خودرو پارس بیشتر بدانید"}
              paraStyles={"hidden"}
            />
            <p className='mt-5 mb-10 text-justify leading-relaxed text-gray-700'>
              رخش خودرو با هدف ارائه تجربه‌ای مطمئن و شفاف در خرید و فروش خودرو فعالیت می‌کند. ما تلاش می‌کنیم با گردآوری مجموعه‌ای از بهترین خودروهای بازار، اطلاعات کامل و دقیق را در اختیار مشتریان قرار دهیم تا فرآیند انتخاب و خرید خودرو با اطمینان و آرامش بیشتری انجام شود.
            </p>
            
            <div className='grid gap-6 md:grid-cols-2'>
              {/* کارت ۱ */}
              <div className='p-6 rounded-2xl bg-primary/10 border border-black/20 shadow-lg hover:shadow-xl transition-shadow duration-300 text-right'>
                <h5 className='text-xl font-bold mb-3 text-gray-800'>برند‌های معتبر</h5>
                <p className='text-sm mt-2 text-gray-600 leading-relaxed'>
                 رخش خودرو با هدف ارائه نسل جدیدی از خدمات و محصولات صنعت خودرو، فعالیت خود را بر پایه کیفیت، نوآوری و توسعه پایدار بنا نهاده است. به عنوان نماینده رسمی برندهای معتبر Toyota و BYD، افتخار داریم جدیدترین خودروهای روز دنیا را با بالاترین استانداردهای جهانی در اختیار مشتریان ایرانی قرار دهیم و تجربه‌ای متفاوت از کیفیت، فناوری و اطمینان را رقم بزنیم.
                </p>
              </div>
              
              {/* کارت ۲ */}
              <div className='p-6 rounded-2xl bg-primaryOne/10 border border-black/20 shadow-lg hover:shadow-xl transition-shadow duration-300 text-right'>
                <h5 className='text-xl font-bold mb-3 text-gray-800'>انرژی پاک</h5>
                <p className='text-sm mt-2 text-gray-600 leading-relaxed'>
                 ما باور داریم آینده صنعت خودرو متعلق به فناوری‌های هوشمند، مصرف بهینه انرژی و حمل‌ونقل پاک است. به همین دلیل، رخش خودرو همواره تلاش می‌کند با تمرکز بر خودروهای هیبریدی،  پلاگین هیبرید و تمام برقی، محصولاتی را به بازار ایران عرضه کند که علاوه بر بهره‌گیری از پیشرفته‌ترین فناوری‌های روز، مصرف سوخت کمتر، آلایندگی پایین‌تر و سازگاری بیشتری با محیط زیست داشته باشند. این رویکرد، بخشی از مسئولیت ما در قبال نسل آینده و توسعه پایدار کشور است.
                </p>
              </div>
              
              {/* کارت ۳ */}
              <div className='p-6 rounded-2xl bg-primary/10 border border-black/20 shadow-lg hover:shadow-xl transition-shadow duration-300 text-right'>
                <h5 className='text-xl font-bold mb-3 text-gray-800'>پشتیبانی کامل</h5>
                <p className='text-sm mt-2 text-gray-600 leading-relaxed'>
                 در رخش خودرو، کیفیت تنها به محصول محدود نمی‌شود؛ بلکه در تمامی مراحل، از انتخاب برندهای جهانی و تأمین خودرو تا فروش، خدمات پس از فروش و پشتیبانی مشتریان، رعایت بالاترین استانداردهای حرفه‌ای را سرلوحه فعالیت خود قرار داده‌ایم. ما معتقدیم اعتماد مشتریان، ارزشمندترین سرمایه هر مجموعه است و این اعتماد تنها با صداقت، تعهد و ارائه خدماتی فراتر از انتظار به دست می‌آید.
                </p>
              </div>
              
              {/* کارت ۴ */}
              <div className='p-6 rounded-2xl bg-primary/10 border border-black/20 shadow-lg hover:shadow-xl transition-shadow duration-300 text-right'>
                <h5 className='text-xl font-bold mb-3 text-gray-800'>شفافیت قیمت</h5>
                <p className='text-sm mt-2 text-gray-600 leading-relaxed'>
                 چشم‌انداز رخش خودرو، تبدیل شدن به یکی از پیشروترین شرکت‌های صنعت خودرو در ایران و منطقه است؛ مجموعه‌ای که با تکیه بر همکاری با برندهای مطرح جهانی، ارائه فناوری‌های نوین و سرمایه‌گذاری بر راهکارهای حمل‌ونقل پایدار، نقشی مؤثر در آینده صنعت خودروی کشور ایفا کند.
                </p>
              </div>
            </div>
          </div>
        </div>
        
        {/* IMAGE - RIGHT SIDE */}
        <div className='flex-[5] flex gap-7'>
          <div className='relative flex justify-end mb-8'>
            <img 
              src={assets.about1} 
              alt="نمایش خودروهای رخش خودرو"
              className='rounded-2xl shadow-xl hover:shadow-2xl transition-shadow duration-300 w-full max-w-md'
            />
          </div>
          <div className='relative flex justify-end mt-8'>
            <img 
              src={assets.about2} 
              alt="نمایشگاه رخش خودرو"
              className='rounded-2xl shadow-xl hover:shadow-2xl transition-shadow duration-300 w-full max-w-md'
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export default About
