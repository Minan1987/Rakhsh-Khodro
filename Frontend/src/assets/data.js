// ========== آیکون‌ها و فایل‌های کوچک ==========
import logoImg from "./logo.svg";
import logoImg2 from "/rakhsh-logo.svg";
import search from './search.svg'
import user from './user.svg'
import menu from './menu.svg'
import close from './close.svg'
import bg from './bg.png'
import right from './right.svg'
import pin from './pin.svg'
import calendar from './calendar.svg'
import star from './star.svg'
import sliders from './sliders.svg'
import car from './car.svg'
import carBlack from './car-black.svg'
import carPlus from './car-plus.svg'
import transmission from './transmission.svg'
import seats from './seats.svg'
import fuelType from './fuel-type.svg'
import odometer from './odometer.svg'
import facebook from './facebook.svg'
import instagram from './instagram.svg'
import twitter from './twitter.svg'
import linkedin from './linkedin.svg'
import mail from './mail.svg'
import phone from './phone.svg'
import house from './house.svg'
import dollar from './dollar.svg'
import pound from './pound.svg'
import map from './map.svg'
import list from './list.svg'
import dashboard from './dashboard.svg'
import about1 from "../assets/about1.png";
import about2 from "../assets/about2.png";
import banner from "../assets/banner.png";
import agencyReg from "../assets/agencyReg.png";
import uploadIcon from "../assets/upload_icon.png"
import banner1 from "./banner1.webp";
import banner2 from "./banner2.webp";
import banner3 from "./banner3.jpg";
import banner4 from "./banner4.png";
import toyotaLogo from "../assets/toyota.png";
import bydLogo from "../assets/byd.png";

export const assets = {
    logoImg,
    logoImg2,
    search,
    user,
    menu,
    close,
    bg,
    right,
    pin,
    calendar,
    star,
    sliders,
    odometer,
    transmission,
    seats,
    fuelType,
    car,
    carBlack,
    carPlus,
    facebook,
    instagram,
    twitter,
    linkedin,
    mail,
    phone,
    dollar,
    house,
    pound,
    map,
    dashboard,
    list,
    about1,
    about2,
    banner,
    banner4,
    agencyReg,
    uploadIcon
}

// ========== ویدئوهای بنر (از public) ==========
export const heroSlides = [
    { id: 1, type: "video", src: "/assets/promo-web.mp4" },
    { id: 2, type: "video", src: "/assets/promo3-web.mp4" },
];

// ========== اطلاعات ماشین‌ها ==========
export const featuredCars = [
    {
        id: 1,
        name: "BYD SEALION 6",
        brand: "BYD",
        image: "/images/sealion6/sealion6-pc-1.webp",
        catalogUrl: "/catalogs/BYDSeaLion06.pdf",
        price: "---",
        engine: "پلاگین هیبرید",
        transmission: "E-CVT",
        fuelConsumption: "۶.۵ لیتر",
        acceleration: "۸.۵ ثانیه",
        seats: "۵ نفر",
        warranty: "--",
        galleryImages: [
            "/images/sealion6/sealion6-back-seats.webp",
            "/images/sealion6/sealion6-black.webp",
            "/images/sealion6/sealion6-interior.webp",
            "/images/sealion6/sealion6-interior-1.webp",
            "/images/sealion6/sealion6-interior-screen.webp",
            "/images/sealion6/sealion6-nfc.webp",
            "/images/sealion6/sealion-back.webp",
            "/images/sealion6/sealion-top.webp",
        ],
        videos: [
            {
                id: 1,
                title: 'ویدیوی معرفی BYD SEALION 6',
                thumbnail: "/images/sealion6/sealion6-pc-1.webp",
                url: "/images/sealion6/sealion-6-promo.mp4",
            }
        ],
        features: [
            { icon: '🎵', title: 'سیستم کنترل صوتی', desc: 'با ۱۲ بلندگو' },
            { icon: '🔋', title: 'باتری لیتیوم فسفات', desc: 'عمر طولانی' },
            { icon: '📱', title: 'صفحه نمایش لمسی', desc: '15,6 اینچ' },
            { icon: '🔑', title: 'ورود بدون کلید', desc: 'ورود و استارت بدون کلید/تشخیص چهره' },
            { icon: '❄️', title: 'تهویه ', desc: 'سیستم تهویه/دریچه تهویه عقب' },
            { icon: '🚗', title: 'کنترل هوشمند', desc: 'استارت کنترل از راه دور با موبایل' }
        ]
    },
    {
        id: 2,
        name: "BYD SEAL 5",
        brand: "BYD",
        image: "/images/seal5/seal5-pc.webp",
        catalogUrl: "/catalogs/BYDSeal05.pdf",
        price: "---",
        engine: "پلاگین هیبرید",
        transmission: "E-CVT",
        fuelConsumption: "6,5 لیتر",
        acceleration: "7,6 ثانیه",
        seats: "۵ نفر",
        warranty: "--",
        galleryImages: [
            "/images/seal5/seal5-pc.webp",
            "/images/seal5/seal5-back.webp",
            "/images/seal5/seal5-back2.webp",
            "/images/seal5/seal5-battry.webp",
            "/images/seal5/seal5-front.webp",
            "/images/seal5/seal5-interior.webp",
            "/images/seal5/seal5-screen.webp",
            "/images/seal5/seal5-seet.webp",
            "/images/seal5/seal5-top.webp",
        ],
        videos: [
            {
                id: 1,
                title: 'ویدیوی معرفی BYD SEAL 5',
                thumbnail: "/images/sealion6/sealion6-pc-1.webp",
                url: "/images/sealion6/sealion-6-promo.mp4",
            }
        ],
        features: [
            { icon: '🎵', title: 'سیستم صوتی حرفه‌ای', desc: 'با 6 بلندگو' },
            { icon: '🔋', title: 'باتری لیتیوم فسفات', desc: 'عمر طولانی' },
            { icon: '📱', title: 'صفحه نمایش لمسی', desc: '10,1 اینچ' },
            { icon: '🔑', title: 'ورود بدون کلید', desc: 'سیستم Keyless' },
            { icon: '❄️', title: 'تهویه ', desc: 'تهویه هوا اتوماتیک' },
            { icon: '🚗', title: 'کنترل هوشمند', desc: 'هات اسپات داخلی/کنترل هوشمند موبایل بر روی در ها' }
        ]
    },
    {
        id: 3,
        name: "BYD QIN Plus",
        brand: "BYD",
        image: "/images/qinplus/qinplus-pc.webp",
        catalogUrl: "/catalogs/BYDQinPlus.pdf",
        price: "---",
        engine: "پلاگین هیبرید",
        transmission: "E-CVT",
        fuelConsumption: "۶.۵ لیتر",
        acceleration: "۸.۵ ثانیه",
        seats: "۵ نفر",
        warranty: "--",
        galleryImages: [
            "/images/qinplus/qinplus-pc.webp",
            "/images/qinplus/qinplus-2.jpg",
            "/images/qinplus/qinplus-4.webp",
            "/images/qinplus/quinplus-interior.webp",
        ],
        videos: [
            {
                id: 1,
                title: 'ویدیوی معرفی BYD QIN Plus',
                thumbnail: "/images/sealion6/sealion6-pc-1.webp",
                url: "/images/sealion6/sealion-6-promo.mp4",
            }
        ],
        features: [
            { icon: '🎵', title: 'سیستم صوتی حرفه‌ای', desc: 'با 6 بلندگو' },
            { icon: '🔋', title: 'باتری لیتیوم فسفات', desc: 'عمر طولانی' },
            { icon: '📱', title: 'صفحه نمایش لمسی', desc: ' 10,1 اینچ چرخان' },
            { icon: '🔑', title: 'ورود بدون کلید', desc: 'کلید هوشمند/NFC/گوشی موبایل' },
            { icon: '❄️', title: 'تهویه ', desc: 'تهویه هوا اتوماتیک' },
            { icon: '🚗', title: 'کنترل هوشمند', desc: 'کنترل صوتی/کنترل از راه دور با اپلیکیشن' }
        ]
    },
    {
        id: 4,
        name: "Toyota Corolla Cross",
        brand: "Toyota",
        image: "/images/toyotacrollacross/toyotacrollacross-pc.webp",
        catalogUrl: "/catalogs/catalog-1.pdf",
        price: "---",
        engine: "هیبریدی",
        transmission: "E-CVT",
        fuelConsumption: "ترکیبی 4.6",
        acceleration: "7.4 ثانیه",
        seats: "۵ نفر",
        warranty: "--",
        galleryImages: [
            "/images/toyotacrollacross/toyotacrollacross1.webp",
            "/images/toyotacrollacross/toyotacrollacross-inter.webp",
            "/images/toyotacrollacross/toyotacrollacross-inter2.webp",
            "/images/toyotacrollacross/toyotacrollacross-road.webp",
            "/images/toyotacrollacross/toyotacrollacross-screen.webp",
        ],
        videos: [
            {
                id: 1,
                title: 'ویدیوی معرفی Toyota Corolla Cross',
                thumbnail: "/images/toyotacrollacross/toyotacrollacross-pc.webp",
                url: "/images/sealion6/sealion-6-promo.mp4",
            }
        ],
        features: [
            { icon: '🎵', title: 'سیستم صوتی حرفه‌ای', desc: 'با 4 بلندگو' },
            { icon: '🔋', title: 'باتری لیتیوم فسفات', desc: 'عمر طولانی' },
            { icon: '📱', title: 'صفحه نمایش لمسی', desc: ' 10.25 اینچ' },
            { icon: '🔑', title: 'ورود بدون کلید', desc: 'سیستم Keyless' },
            { icon: '❄️', title: 'تهویه ', desc: 'تهویه هوا اتوماتیک' },
            { icon: '🚗', title: 'کنترل هوشمند', desc: 'سیستم خودران Toyota Pilot سطح 2' }
        ]
    },
    {
        id: 5,
        name: "BYD Song Plus",
        brand: "BYD",
        image: "/images/songplus/BYD-song-plus-2.webp",
        catalogUrl: "/catalogs/BYDSongPlus.pdf",
        price: "---",
        engine: "پلاگین هیبرید توربو",
        transmission: "اتوماتیک",
        fuelConsumption: "۶.۵ لیتر",
        acceleration: "۸.۵ ثانیه",
        seats: "۵ نفر",
        warranty: "--",
        galleryImages: [
            "/images/songplus/BYD-song-plus-1.webp",
            "/images/songplus/BYD-song-plus-2.webp",
            "/images/songplus/BYD-song-plus-3.webp",
            "/images/songplus/BYD-song-plus-4.webp",
        ],
        videos: [
            {
                id: 1,
                title: 'ویدیوی معرفی BYD Song Plus',
                thumbnail: "/images/songplus/songplus-pc.webp",
                url: "/images/sealion6/sealion-6-promo.mp4",
            }
        ],
        features: [
            { icon: '🎵', title: 'سیستم صوتی حرفه‌ای', desc: 'با 10 بلندگو' },
            { icon: '🔋', title: 'باتری لیتیوم فسفات', desc: 'عمر طولانی' },
            { icon: '📱', title: 'صفحه نمایش لمسی', desc: ' 15,6 اینچ چرخان' },
            { icon: '🔑', title: 'ورود بدون کلید', desc: 'کارت کلید NFC' },
            { icon: '❄️', title: 'تهویه ', desc: 'تهویه هوا اتوماتیک' },
            { icon: '🚗', title: 'کنترل هوشمند', desc: 'کنترل صوتی' }
        ]
    },
];
