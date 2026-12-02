import React from 'react'

const Title = ({
    title,
    title1,
    title2,
    titleStayles,
    title2Stayles,
    paraStyles,
    para, }) => {
  return (
    <div className={titleStayles}>
        <h4 className=' text-solid'>{title1}</h4>
        <div className="flex flex-col xl:flex-row xl:justify-between">
            <h1 className={`${title2Stayles} capitalize`}>{title2}</h1>
            <p className={`${paraStyles} max-w-lg xl:place-self-end 
            xl:relative xl:bottom-3`}>{para ? para: "رخش خودرو با هدف ارائه تجربه‌ای مطمئن و شفاف در خرید و فروش خودرو فعالیت می‌کند. ما تلاش می‌کنیم با گردآوری مجموعه‌ای از بهترین خودروهای بازار، اطلاعات کامل و دقیق را در اختیار مشتریان قرار دهیم تا فرآیند انتخاب و خرید خودرو با اطمینان و آرامش بیشتری انجام شود."}</p>
        </div>
    </div>
  )
}

export default Title