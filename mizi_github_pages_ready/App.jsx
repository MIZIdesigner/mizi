import { useEffect, useMemo, useRef, useState } from "react";
import {
  MessageCircle,
  Wallet,
  PencilLine,
  BookOpenCheck,
  BadgeCheck,
  ClipboardList,
  Bell,
  Gift,
  DollarSign,
  Users,
  Pencil,
  NotebookPen,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Calculator,
} from "lucide-react";
import "./App.css";

const assetUrl = (path) => {
  if (!path) return "";
  if (/^(https?:|data:|blob:)/.test(path)) return path;

  const cleanPath = String(path).replace(/^\/+/, "");
  const base = import.meta.env.BASE_URL || "/";

  return `${base}${cleanPath}`;
};


const steps = [
  [<MessageCircle size={24} />, "문의"],
  [<Wallet size={24} />, "주문 및\n결제 확인"],
  [<Pencil size={24} />, "작업 시작"],
  [<NotebookPen size={24} />, "1차 러프\n전달"],
  [<PencilLine size={24} />, "피드백 및\n수정"],
  [<BookOpenCheck size={24} />, "2차 작업물\n전달"],
  [<BadgeCheck size={24} />, "최종 완성본\n전달"],
];

const notices = [
  "안내사항을 읽지 않아 생기는 문제는 작가가 책임지지 않습니다.",
  "모든 작업물의 저작권은 미지 MIZI 작가에게 있으며, 의뢰인은 사용권[라이선스]를 소유합니다. 2차 수정, 양도, 판매, AI 생성은 저작권 위반이며 금지합니다.",
  "해당 작업물은 방송용 노래책에 맞춰 제작되었으며, 다른 용도로 사용 시 저작권 위반이 될 수 있으니 꼭 용도 확인 후 의뢰 부탁드립니다.",
  "평일 오전 11 ~ 오후 10시 까지는 바로 확인이 가능하며 이외 시간에는 남겨주신 문의는 확인하는 즉시 답변해 드리고 있습니다.",
  "다만 간혹 아트머그 알림이 기존 작업 알림으로 인해 누락될 수 있으니, 문의 후 24시간 내 답변이 없을 경우 재문의 해주시면 작가가 확인 후 빠르게 답변해드리고 있습니다!",
  "클라이언트의 답변 지연으로 인해 마감일을 지키지 못한 경우 작업자에게는 귀책사유가 없으며, 환불 사유가 될 수 없습니다. (이는 빠른마감, 우선마감, 당일마감 옵션 선택 시에도 동일하게 적용됩니다.)",
];

const guides = [
  {
    number: "01",
    title: "수정 안내",
    desc: "최종 수정 횟수는 총 2회 제공됩니다. 작업과정 중 시안을 드리기 때문에 최종본 전달 후 재작업 수준의 수정은 별도 비용이 발생합니다.",
  },
  {
    number: "02",
    title: "소스 사용",
    desc: "클라이언트가 제공한 이미지, 일러스트, GIF 사용 시 반드시 원작자의 허락을 받은 자료만 사용 가능합니다.(단, 저작권 위반으로 인한 문제 발생 시 책임은 클라이언트에게 있습니다.)",
  },
  {
    number: "03",
    title: "A/S",
    desc: "최종본 전달 후 작업자의 실수로 인해 발생한 오류,  텍스트 수정, 글 크기, 이미지가 밀려 원래 위치로 수정, 필터 적용 등은 1년 내 무상 A/S가 가능합니다.",
  },
  {
    number: "04",
    title: "비공개 옵션",
    desc: "작업물은 트위터(X), 포트폴리오 및 아트머그 샘플로 활용될 수 있으며, 원치 않을 경우 비공개 옵션이 가능합니다.",
  },
  {
    number: "05",
    title: "레퍼런스",
    desc: "레퍼런스는 최대한 구체적으로 제공해 주셔야 원하시는 느낌으로 작업이 가능합니다. (작업물에 대한 구체적인 레퍼런스가 없을 경우, 작업자의 스타일로 작업을 진행하게 되며, 이로 인한 재작업은 추가 비용이 발생할 수 있습니다.)",
  },
  {
    number: "06",
    title: "환불",
    desc: "환불은 아트머그 환불 규정에 따라 진행됩니다.(작업자의 답변 지연으로 인해 마감일을 지키지 못한 경우 마감 옵션의 50% 환불이 진행됩니다.)",
  },
];

const fees = [
  {
    title: "추가 수정",
    price: "2,000원~",
    desc: " 작업 범위 외 추가 수정, 구성 변경, 도형 변경 등 내용 수정 요청 시 해당 됩니다.(작업물의 전체 수정은 재작업에 해당됩니다.)",
  },
  {
    title: "시안 추가",
    price: "10,000원",
    desc: "초기 시안 추가 제공, 작업물에 대한 구체적인 레퍼런스가 없을 경우 시안 추가으로 원하시는 느낌을 확인 후 작업 진행이 가능합니다.",
  },
  {
    title: "재작업",
    price: "노래책의 50%",
    desc: "시트는 변경 되지 않지만 내부의 전체적인 느낌이 변경되는 수정은 재작업에 해당 됩니다.",
  },
  {
    title: "샘플 비공개",
    price: "작업 타입의 50%",
    desc: "트위터(X), 포트폴리오 및 아트머그 샘플 비공개 요청",
  },
  {
    title: "추가 일러스트 작업",
    price: "문의",
    desc: "노래책 외에 메모장이나 글자가 들어가는 곳에 글자가 아닌 퀄리티 있는 일러스트를 넣는 작업입니다. 소재로 해결될 시 해당되지 않습니다.",
  },
  {
    title: "마감",
    price: "5,000원~",
    desc: "빠른마감, 우선마감, 당일마감 옵션에 해당 되며 선택 시 추가금이 발생합니다.",
  },
];

const scheduleStatus = {
  available: {
    label: "예약 가능",
    badge: "가능",
    cellClass: "is-available",
    badgeClass: "is-open",
  },
  working: {
    label: "작업중",
    badge: "작업중",
    cellClass: "is-working",
    badgeClass: "is-working",
  },
  closed: {
    label: "예약 마감",
    badge: "마감",
    cellClass: "is-closed",
    badgeClass: "is-closed",
  },
  off: {
    label: "휴무",
    badge: "휴무",
    cellClass: "is-offday",
    badgeClass: "is-offday",
  },
};

// 4: "working"(작업중), 5: "closed"(마감), 8: "off"(휴무)

const scheduleMonths = [
  {
    id: "2026-06",
    year: 2026,
    month: 6,
    label: "6월",
    title: "2026.06",
    days: {
      
    },
  },
  {
    id: "2026-07",
    year: 2026,
    month: 7,
    label: "7월",
    title: "2026.07",
    days: {
      17: "off",
      18: "off",
      19: "off"
    },
  },
  {
    id: "2026-08",
    year: 2026,
    month: 8,
    label: "8월",
    title: "2026.08",
    days: {
      
    },
  },
];

const portfolioCategories = [
  "기본타입",
  "일러스트 타입",
  "퀄업 타입",
  "웹디자인 타입",
];

const portfolioDescriptions = {
  "기본타입": "기본타입 샘플입니다. 깔끔하고 심플한 구성의 노래책 디자인을 확인할 수 있습니다.",
  "일러스트 타입": "일러스트 타입 샘플입니다. 꾸밈 요소와 캐릭터 포인트가 들어간 디자인을 확인할 수 있습니다.",
  "퀄업 타입": "퀄업 타입 샘플입니다. 더 풍성한 구성과 고급형 디자인을 확인할 수 있습니다.",
  "웹디자인 타입": "웹디자인 타입 샘플입니다. 전용 웹페이지 형태의 디자인을 확인할 수 있습니다.",
};

const portfolioImages = [
  {
    category: "기본타입",
    title: "기본타입 샘플 1",
    tags: ["#기본타입", "#심플", "#유메이로 코코냐님"],
    image: "/유메이로 코코냐님.png",
  },
  {
    category: "기본타입",
    title: "기본타입 샘플 1-2",
    tags: ["#기본타입", "#심플", "#유메이로 코코냐님"],
    image: "/유메이로 코코냐님2.png",
  },
  {
    category: "기본타입",
    title: "기본타입 샘플 1-3",
    tags: ["#기본타입", "#심플", "#유메이로 코코냐님"],
    image: "/유메이로 코코냐님3.png",
  },
  {
    category: "기본타입",
    title: "기본타입 샘플 2",
    tags: ["#기본타입", "#심플", "#박도나님"],
    image: "/도나님.png",
  },
  {
    category: "기본타입",
    title: "기본타입 샘플 2-2",
    tags: ["#기본타입", "#심플", "#박도나님"],
    image: "/도나님2.png",
  },
  {
    category: "기본타입",
    title: "기본타입 샘플 3",
    tags: ["#기본타입", "#심플", "#아즈님"],
    image: "/아즈님.png",
  },
  {
    category: "기본타입",
    title: "기본타입 샘플 3-2",
    tags: ["#기본타입", "#심플", "#아즈님"],
    image: "/아즈님2.png",
  },
  {
    category: "기본타입",
    title: "기본타입 샘플 4",
    tags: ["#기본타입", "#심플", "#레비얀님"],
    image: "/레비얀님.png",
  },
  {
    category: "기본타입",
    title: "기본타입 샘플 4-2",
    tags: ["#기본타입", "#심플", "#레비얀님"],
    image: "/레비얀님2.png",
  },
  {
    category: "기본타입",
    title: "기본타입 샘플 5",
    tags: ["#기본타입", "#심플", "#마무님"],
    image: "/마무님.png",
  },
  {
    category: "기본타입",
    title: "기본타입 샘플 5-2",
    tags: ["#기본타입", "#심플", "#마무님"],
    image: "/마무님2.png",
  },
  {
    category: "기본타입",
    title: "기본타입 샘플 6",
    tags: ["#기본타입", "#심플", "#루시님"],
    image: "/루시님.png",
  },
  {
    category: "기본타입",
    title: "기본타입 샘플 7-2",
    tags: ["#기본타입", "#심플", "#루시님"],
    image: "/루시님2.png",
  },
  {
    category: "기본타입",
    title: "기본타입 샘플 7-2",
    tags: ["#기본타입", "#심플", "#미츠님"],
    image: "/미츠님.png",
  },
  {
    category: "일러스트 타입",
    title: "일러스트 타입 샘플 1",
    tags: ["#일러스트타입", "#디자인", "#꾸밈요소", "#동동이님"],
    image: "/동동이님.png",
  },
  {
    category: "일러스트 타입",
    title: "일러스트 타입 샘플 2",
    tags: ["#일러스트타입", "#디자인", "#꾸밈요소", "#동동이님"],
    image: "/동동이님2.PNG",
  },
  {
    category: "일러스트 타입",
    title: "일러스트 타입 샘플 3",
    tags: ["#일러스트타입", "#디자인", "#꾸밈요소", "#루나VELL님"],
    image: "/루나VELL님.png",
  },
   {
    category: "일러스트 타입",
    title: "일러스트 타입 샘플 4",
    tags: ["#일러스트타입", "#디자인", "#꾸밈요소", "#비공개"],
    image: "/비공개.png",
  },
  {
    category: "일러스트 타입",
    title: "일러스트 타입 샘플 5",
    tags: ["#일러스트타입", "#디자인", "#꾸밈요소", "#실폭님"],
    image: "/실폭님2.PNG",
  },
  {
    category: "일러스트 타입",
    title: "일러스트 타입 샘플 5-2",
    tags: ["#일러스트타입", "#디자인", "#꾸밈요소", "#실폭님"],
    image: "/실폭님.PNG",
  },
  {
    category: "퀄업 타입",
    title: "퀄업 타입 샘플 1",
    tags: ["#퀄업", "#풀디자인", "#고급형", "#아샤님"],
    image: "/아샤님.png",
  },
  {
    category: "퀄업 타입",
    title: "퀄업 타입 샘플 2",
    tags: ["#퀄업", "#풀디자인", "#고급형", "#백초아님"],
    image: "/백초아님.png",
  },
  {
    category: "퀄업 타입",
    title: "퀄업 타입 샘플 3",
    tags: ["#퀄업", "#풀디자인", "#고급형", "#짜루님"],
    image: "/짜루님.png",
  },
  {
    category: "웹디자인 타입",
    title: "웹디자인 타입 샘플 1",
    tags: ["#웹", "#풀디자인", "#고급형", "#전용 웹"],
    image: "/준비중.png",
  },
];

const estimateWorkTypes = {
  basic: {
    label: "기본타입",
    price: 30000,
    deadlines: {
      none: {
        label: "일반마감",
        price: 0,
      },
      priority: {
        label: "우선마감(4일 내 전달)",
        price: 5000,
      },
      today: {
        label: "당일마감(24시간 내 전달)",
        price: 10000,
      },
    },
  },
  illustration: {
    label: "일러타입",
    price: 45000,
    deadlines: {
      none: {
        label: "일반마감",
        price: 0,
      },
      priority: {
        label: "우선마감(4일 내 전달)",
        price: 10000,
      },
      today: {
        label: "당일마감(24시간 내 전달)",
        price: 20000,
      },
    },
  },
  quality: {
    label: "퀄업 타입",
    price: 65000,
    deadlines: {
      none: {
        label: "일반마감",
        price: 0,
      },
      priority: {
        label: "우선마감(4일 내 전달)",
        price: 20000,
      },
      fast: {
        label: "당일마감(24시간 내 전달)",
        price: 40000,
      },
    },
  },
  web: {
    label: "웹디자인 타입",
    price: 100000,
    deadlines: {
      none: {
        label: "일반마감",
        price: 0,
      },
      priority: {
        label: "우선마감(6일 내 전달)",
        price: 40000,
      },
      fast: {
        label: "빠른마감(2일 내 전달)",
        price: 80000,
      },
    },
  },
};

const weekLabels = ["일", "월", "화", "수", "목", "금", "토"];

function getCalendarDays(year, month) {
  const firstDay = new Date(year, month - 1, 1).getDay();
  const lastDate = new Date(year, month, 0).getDate();

  const emptyDays = Array.from({ length: firstDay }, (_, index) => ({
    type: "empty",
    key: `empty-start-${index}`,
  }));

  const monthDays = Array.from({ length: lastDate }, (_, index) => ({
    type: "day",
    key: `day-${index + 1}`,
    day: index + 1,
  }));

  const totalLength = emptyDays.length + monthDays.length;
  const endEmptyLength = totalLength % 7 === 0 ? 0 : 7 - (totalLength % 7);

  const endEmptyDays = Array.from({ length: endEmptyLength }, (_, index) => ({
    type: "empty",
    key: `empty-end-${index}`,
  }));

  return [...emptyDays, ...monthDays, ...endEmptyDays];
}

function ScheduleCalendar() {
  const [activeMonthId, setActiveMonthId] = useState(scheduleMonths[0].id);
  const [selectedDay, setSelectedDay] = useState(null);

  const activeMonth =
    scheduleMonths.find((month) => month.id === activeMonthId) ||
    scheduleMonths[0];

  const calendarDays = useMemo(
    () => getCalendarDays(activeMonth.year, activeMonth.month),
    [activeMonth],
  );

  const selectedStatusKey = selectedDay
    ? activeMonth.days[selectedDay] || "available"
    : null;

  const selectedStatus = selectedStatusKey
    ? scheduleStatus[selectedStatusKey]
    : null;

  const handleMonthClick = (monthId) => {
    setActiveMonthId(monthId);
    setSelectedDay(null);
  };

  return (
    <article className="card booking-calendar-card schedule-wide">
      <div className="calendar-title-row">
        <h2 className="section-title">
          <CalendarDays size={20} />
          일정 캘린더
        </h2>

        <p className="schedule-desc">
          예약 가능 여부를 확인해 주세요. 일정은 작업 상황에 따라 변경될 수
          있습니다.
        </p>
      </div>

      <div className="booking-calendar-top">
        <div className="booking-month-tabs">
          {scheduleMonths.map((month) => (
            <button
              type="button"
              key={month.id}
              className={`booking-month-tab ${
                activeMonth.id === month.id ? "active" : ""
              }`}
              onClick={() => handleMonthClick(month.id)}
            >
              {month.label}
            </button>
          ))}
        </div>

        <strong className="booking-current-month">{activeMonth.title}</strong>
      </div>

      <div className="schedule-legend">
        {Object.entries(scheduleStatus).map(([key, status]) => (
          <span className={`schedule-legend-item ${key}`} key={key}>
            <i />
            {status.label}
          </span>
        ))}
      </div>

      <div className="booking-week-row">
        {weekLabels.map((label, index) => (
          <div
            className={`booking-week-label ${
              index === 0 ? "sun" : index === 6 ? "sat" : ""
            }`}
            key={label}
          >
            {label}
          </div>
        ))}
      </div>

      <div className="booking-grid">
        {calendarDays.map((date) => {
          if (date.type === "empty") {
            return (
              <div
                className="booking-day-cell is-empty"
                key={date.key}
                aria-hidden="true"
              />
            );
          }

          const statusKey = activeMonth.days[date.day] || "available";
          const status = scheduleStatus[statusKey];
          const isSelected = selectedDay === date.day;

          return (
            <button
              type="button"
              className={`booking-day-cell ${status.cellClass} ${
                isSelected ? "is-selected" : ""
              }`}
              key={date.key}
              onClick={() => setSelectedDay(date.day)}
            >
              <span className="booking-day-number">{date.day}</span>
              <span className={`booking-day-badge ${status.badgeClass}`}>
                {status.badge}
              </span>
            </button>
          );
        })}
      </div>

      <div className="booking-selected-box">
        {selectedDay && selectedStatus ? (
          <>
            <span>
              {activeMonth.month}월 {selectedDay}일
            </span>
            <b>{selectedStatus.label}</b>
          </>
        ) : (
          <>
            <span>날짜를 선택하면</span>
            <b>일정 상태가 표시됩니다</b>
          </>
        )}
      </div>

      <p className="booking-calendar-note">
        * 실제 예약 확정 여부는 문의 후 조율됩니다.
      </p>
    </article>
  );
}

function PortfolioSection() {
  const [activeCategory, setActiveCategory] = useState("기본타입");
  const [selectedSample, setSelectedSample] = useState(null);
  const trackRef = useRef(null);

  const filteredImages = portfolioImages.filter(
    (item) => item.category === activeCategory,
  );

  const openImage = (item) => {
    const imageUrl = new URL(assetUrl(item.image), window.location.origin).href;
    const isInIframe = window.self !== window.top;

    if (isInIframe) {
      window.parent.postMessage(
        {
          source: "kimmizi-artmug",
          type: "open-sample-modal",
          image: imageUrl,
          title: item.title,
        },
        "*",
      );
      return;
    }

    setSelectedSample({
      ...item,
      image: imageUrl,
    });
  };

  const handleCategoryClick = (category) => {
    setActiveCategory(category);

    requestAnimationFrame(() => {
      trackRef.current?.scrollTo({ left: 0, behavior: "smooth" });
    });
  };

  const scrollPortfolio = (direction) => {
    if (!trackRef.current) return;

    const track = trackRef.current;
    const card = track.querySelector(".image-card");
    const style = window.getComputedStyle(track);
    const gap = parseFloat(style.columnGap || style.gap) || 0;
    const scrollAmount = card ? card.offsetWidth + gap : track.clientWidth;

    track.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  return (
    <section className="portfolio-showcase">
      <div className="portfolio-head">
        <h2>샘플</h2>

        <div className="portfolio-tabs">
          {portfolioCategories.map((category) => (
            <button
              type="button"
              key={category}
              className={activeCategory === category ? "active" : ""}
              onClick={() => handleCategoryClick(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <p>{portfolioDescriptions[activeCategory]}</p>
      </div>

      <div className="portfolio-slider">
        <button
          className="slide-arrow left"
          type="button"
          onClick={() => scrollPortfolio("left")}
          aria-label="이전 포트폴리오"
        >
          <ChevronLeft size={34} />
        </button>

        <div className="portfolio-track" ref={trackRef}>
          {filteredImages.map((item) => (
            <article className="image-card" key={item.title}>
              <button
                type="button"
                className="portfolio-image-thumb"
                onClick={() => openImage(item)}
              >
                <img src={assetUrl(item.image)} alt={item.title} />
              </button>

              <div className="image-info">
                <h3>{item.title}</h3>

                <div className="image-tags">
                  {item.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>

        <button
          className="slide-arrow right"
          type="button"
          onClick={() => scrollPortfolio("right")}
          aria-label="다음 포트폴리오"
        >
          <ChevronRight size={34} />
        </button>
      </div>

      {selectedSample && (
        <div
          className="sample-modal"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedSample(null)}
        >
          <button
            type="button"
            className="sample-modal-close"
            onClick={() => setSelectedSample(null)}
            aria-label="샘플 크게 보기 닫기"
          >
            ×
          </button>

          <div
            className="sample-modal-inner"
            onClick={(event) => event.stopPropagation()}
          >
            <img src={selectedSample.image} alt={selectedSample.title} />
          </div>
        </div>
      )}
    </section>
  );
}

function RequestForm() {
  const formatNumbers = ["1", "2", "3", "5", "7", "8", "10"];


  const [form, setForm] = useState({
    streamerName: "",
    platform: "",
    workType: "basic",
    deadlineType: "none",
    extraDraft: false,
    privateSample: false,
    extraIllustration: false,
    extraRevision: 0,
    mainColor: "#ffccd7",
    subColor: "#fc5183",
    characterPoint: "",
    styleText: "",
    formatKind: "basic",
    formatNumbers: [],
    reference: "",
    personPhoto: "",
    extraOptionMemo: "",
    portfolioDeadline: "",
  });

  const currentType = estimateWorkTypes[form.workType];
  const currentDeadline =
    currentType.deadlines[form.deadlineType] || currentType.deadlines.none;

  const basePrice = currentType.price;
  const deadlinePrice = currentDeadline.price;
  const draftPrice = form.extraDraft ? 10000 : 0;
  const revisionPrice = form.extraRevision * 2000;

  const subtotal = basePrice + deadlinePrice + draftPrice + revisionPrice;
  const privatePrice = form.privateSample ? Math.round(basePrice * 0.5) : 0;
  const totalPrice = subtotal + privatePrice;

  const formatPrice = (price) => price.toLocaleString("ko-KR");

  const updateForm = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleWorkTypeChange = (key) => {
    setForm((prev) => ({
      ...prev,
      workType: key,
      deadlineType: "none",
    }));
  };

  const selectedOptions = [
    form.extraDraft ? `시안 추가 +${formatPrice(draftPrice)}원` : null,
    form.extraRevision > 0
      ? `추가 수정 ${form.extraRevision}회 +${formatPrice(revisionPrice)}원`
      : null,
    form.extraIllustration ? "추가 일러스트 작업 문의" : null,
    form.privateSample
      ? `샘플 비공개 +${formatPrice(privatePrice)}원 (작업 타입의 50%)`
      : null,
    form.extraOptionMemo ? `기타: ${form.extraOptionMemo}` : null,
  ].filter(Boolean);

  const selectedFormatText =
    form.formatKind === "basic"
      ? "기본형식"
      : form.formatNumbers.length > 0
        ? `커스텀형식 ${form.formatNumbers.map((number) => `${number}번`).join(", ")}`
        : "커스텀형식 번호 미선택";

  const toggleFormatNumber = (number) => {
    setForm((prev) => {
      const hasNumber = prev.formatNumbers.includes(number);

      return {
        ...prev,
        formatNumbers: hasNumber
          ? prev.formatNumbers.filter((item) => item !== number)
          : [...prev.formatNumbers, number],
      };
    });
  };

  const isValidHex = (value) => /^#[0-9A-Fa-f]{6}$/.test(value);

  const normalizeHex = (value, fallback) => {
    const trimmed = value.trim();
    const withHash = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;

    return isValidHex(withHash) ? withHash.toUpperCase() : fallback;
  };

  const safeMainColor = isValidHex(form.mainColor) ? form.mainColor : "#ffccd7";
  const safeSubColor = isValidHex(form.subColor) ? form.subColor : "#fc5183";

  const selectedColorText = `메인 컬러(${safeMainColor.toUpperCase()}), 서브 컬러(${safeSubColor.toUpperCase()})`;

  const requestText = `🎀 MIZI 신청서

스트리머 활동명: ${form.streamerName || "미작성"}
플랫폼: ${form.platform || "미작성"}

예상 견적: ${formatPrice(totalPrice)}원
작업 타입: ${currentType.label} / ${formatPrice(basePrice)}원
마감 옵션: ${currentDeadline.label}${
    deadlinePrice > 0 ? ` / +${formatPrice(deadlinePrice)}원` : " / 추가금 없음"
  }

색상코드: ${selectedColorText}
캐릭터 포인트: ${form.characterPoint || "미작성"}
스타일: ${form.styleText || "미작성"}
형식: ${selectedFormatText}

레퍼런스: ${form.reference || "미작성"}
인물사진: ${form.personPhoto || "미작성"}

추가옵션:
${selectedOptions.length > 0 ? selectedOptions.map((item) => `- ${item}`).join("\n") : "- 없음"}

원하는 포트폴리오 업로드 기한: ${form.portfolioDeadline || "미작성"}`;

  const copyRequest = async () => {
    const requiredFields = [
      { key: "streamerName", label: "스트리머 활동명" },
      { key: "platform", label: "플랫폼" },
      { key: "characterPoint", label: "캐릭터 포인트" },
      { key: "styleText", label: "스타일" },
      { key: "personPhoto", label: "인물사진" },
      { key: "reference", label: "레퍼런스" },
      { key: "portfolioDeadline", label: "원하는 포트폴리오 업로드 기한" },
    ];

    const missingFields = requiredFields
      .filter(({ key }) => !form[key].trim())
      .map(({ label }) => label);

    if (missingFields.length > 0) {
      alert(`필수 항목을 작성해 주세요!\n- ${missingFields.join("\n- ")}`);
      return;
    }

    try {
      await navigator.clipboard.writeText(requestText);
      alert("신청 양식이 복사되었습니다!");
    } catch {
      alert("복사에 실패했습니다. 내용을 직접 선택해서 복사해 주세요.");
    }
  };

  return (
    <section className="request-card">
      <div className="request-head">
        <span>REQUEST</span>
        <h2>
          <Calculator size={20} />
          신청서 작성 & 실시간 견적
        </h2>
        <p>신청서 양식을 작성하면 예상 견적과 신청 문구가 자동으로 정리됩니다.</p>
      </div>

      <div className="request-layout">
        <div className="request-form">
          <div className="request-group">
            <h3>기본 정보</h3>

            <label>
              <span>스트리머 활동명 <em className="required-star">*</em></span>
              <input
                type="text"
                placeholder="스트리머 활동명을 입력해 주세요"
                value={form.streamerName}
                onChange={(event) => updateForm("streamerName", event.target.value)}
              />
            </label>

            <label>
              <span>플랫폼 <em className="required-star">*</em></span>
              <input
                type="text"
                placeholder="ex) 치지직 / 트위치 / 유튜브 / SOOP 등"
                value={form.platform}
                onChange={(event) => updateForm("platform", event.target.value)}
              />
            </label>
          </div>

          <div className="request-group">
            <h3>작업 타입</h3>

            <div className="estimate-type-grid">
              {Object.entries(estimateWorkTypes).map(([key, item]) => (
                <button
                  type="button"
                  key={key}
                  className={form.workType === key ? "active" : ""}
                  onClick={() => handleWorkTypeChange(key)}
                >
                  <strong>{item.label}</strong>
                  <span>{formatPrice(item.price)}원</span>
                </button>
              ))}
            </div>
          </div>

          <div className="request-group">
            <h3>마감 옵션</h3>

            <div className="estimate-type-grid">
              {Object.entries(currentType.deadlines).map(([key, item]) => (
                <button
                  type="button"
                  key={key}
                  className={form.deadlineType === key ? "active" : ""}
                  onClick={() => updateForm("deadlineType", key)}
                >
                  <strong>{item.label}</strong>
                  <span>
                    {item.price === 0
                      ? "추가금 없음"
                      : `+${formatPrice(item.price)}원`}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="request-group">
            <h3>디자인 양식</h3>

            <div className="hex-color-box">
              <span className="color-select-title">색상코드</span>

              <div className="hex-color-grid">
                <label className="hex-color-item">
                  <span>메인 컬러</span>

                  <div className="hex-color-control">
                    <input
                      type="color"
                      value={safeMainColor}
                      onChange={(event) =>
                        updateForm("mainColor", event.target.value.toUpperCase())
                      }
                    />

                    <input
                      className="hex-text-input"
                      type="text"
                      value={form.mainColor}
                      placeholder="#FFCCD7"
                      onChange={(event) =>
                        updateForm("mainColor", event.target.value)
                      }
                      onBlur={(event) =>
                        updateForm(
                          "mainColor",
                          normalizeHex(event.target.value, "#FFCCD7"),
                        )
                      }
                    />
                  </div>
                </label>

                <label className="hex-color-item">
                  <span>서브 컬러</span>

                  <div className="hex-color-control">
                    <input
                      type="color"
                      value={safeSubColor}
                      onChange={(event) =>
                        updateForm("subColor", event.target.value.toUpperCase())
                      }
                    />

                    <input
                      className="hex-text-input"
                      type="text"
                      value={form.subColor}
                      placeholder="#FC5183"
                      onChange={(event) =>
                        updateForm("subColor", event.target.value)
                      }
                      onBlur={(event) =>
                        updateForm(
                          "subColor",
                          normalizeHex(event.target.value, "#FC5183"),
                        )
                      }
                    />
                  </div>
                </label>
              </div>
            </div>

            <label>
              <span>캐릭터 포인트 <em className="required-star">*</em></span>
              <input
                type="text"
                placeholder="ex) 달, 별, 구름, 고양이 발바닥 ( 딱히 없으시면 작가가 의뢰자분의 캐릭터에 맞춰 제작합니다. )"
                value={form.characterPoint}
                onChange={(event) =>
                  updateForm("characterPoint", event.target.value)
                }
              />
            </label>

            <label>
              <span>스타일 <em className="required-star">*</em></span>
              <input
                type="text"
                placeholder="ex) 책, 인터넷, 악보, 스케치북, 포스타입, 편지지 등"
                value={form.styleText}
                onChange={(event) => updateForm("styleText", event.target.value)}
              />
            </label>
          </div>

          <div className="request-group">
            <h3>형식</h3>
            <p className="request-help">
              기본형식 또는 커스텀형식을 선택해 주세요. 커스텀형식 선택 시 번호를 고를 수 있습니다.
            </p>

            <div className="format-sample-image">
              <img
                src={assetUrl("/형식.png")}
                alt="형식 예시"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            </div>

            <div className="estimate-type-grid">
              <button
                type="button"
                className={form.formatKind === "basic" ? "active" : ""}
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    formatKind: "basic",
                    formatNumbers: [],
                  }))
                }
              >
                <strong>기본형식</strong>
                <span>번호 선택 없음</span>
              </button>

              <button
                type="button"
                className={form.formatKind === "custom" ? "active" : ""}
                onClick={() => updateForm("formatKind", "custom")}
              >
                <strong>커스텀형식</strong>
                <span>번호 선택 필요</span>
              </button>
            </div>

            {form.formatKind === "custom" && (
              <div className="format-number-wrap">
                <span>커스텀 번호 선택</span>

                <div className="format-number-grid">
                  {formatNumbers.map((number) => (
                    <button
                      type="button"
                      key={number}
                      className={form.formatNumbers.includes(number) ? "active" : ""}
                      onClick={() => toggleFormatNumber(number)}
                    >
                      {number}번
                    </button>
                  ))}
                </div>

                <p className="format-number-help">
                  여러 번호를 중복 선택할 수 있습니다.
                </p>
              </div>
            )}
          </div>

          <div className="request-group">
            <h3>추가 옵션</h3>

            <label className="estimate-check">
              <input
                type="checkbox"
                checked={form.extraDraft}
                onChange={(event) =>
                  updateForm("extraDraft", event.target.checked)
                }
              />
              <span>
                시안 추가
                <b>+10,000원</b>
              </span>
            </label>

            <label className="estimate-check">
              <input
                type="checkbox"
                checked={form.privateSample}
                onChange={(event) =>
                  updateForm("privateSample", event.target.checked)
                }
              />
              <span>
                샘플 비공개
                <b>작업 타입의 50%</b>
              </span>
            </label>

            <label className="estimate-check">
              <input
                type="checkbox"
                checked={form.extraIllustration}
                onChange={(event) =>
                  updateForm("extraIllustration", event.target.checked)
                }
              />
              <span>
                추가 일러스트 작업
                <b>문의</b>
              </span>
            </label>

            <div className="estimate-count">
              <div>
                <strong>추가 수정</strong>
                <span>1회당 2,000원</span>
              </div>

              <div className="count-control">
                <button
                  type="button"
                  onClick={() =>
                    updateForm("extraRevision", Math.max(0, form.extraRevision - 1))
                  }
                >
                  -
                </button>
                <b>{form.extraRevision}</b>
                <button
                  type="button"
                  onClick={() =>
                    updateForm("extraRevision", form.extraRevision + 1)
                  }
                >
                  +
                </button>
              </div>
            </div>

            <label>
              <span>추가옵션 메모</span>
              <input
                type="text"
                placeholder="추가로 원하는 옵션이나 문의할 내용을 적어 주세요"
                value={form.extraOptionMemo}
                onChange={(event) =>
                  updateForm("extraOptionMemo", event.target.value)
                }
              />
            </label>
          </div>

          <div className="request-group">
            <h3>자료</h3>

            <label>
              <span>레퍼런스 <em className="required-star">*</em></span>
              <textarea
                placeholder="참고 이미지 링크, 원하는 분위기, 참고 사이트 등을 적어 주세요"
                value={form.reference}
                onChange={(event) => updateForm("reference", event.target.value)}
              />
            </label>

            <label>
              <span>인물사진 <em className="required-star">*</em></span>
              <textarea
                placeholder="구글 드라이브, 트위터, 이미지 링크 등을 적어 주세요"
                value={form.personPhoto}
                onChange={(event) => updateForm("personPhoto", event.target.value)}
              />
            </label>

            <label>
              <span>원하는 포트폴리오 업로드 기한 <em className="required-star">*</em></span>
              <input
                type="text"
                placeholder="ex) 8월 이후 / 작업 공개 가능 날짜 / 비공개"
                value={form.portfolioDeadline}
                onChange={(event) =>
                  updateForm("portfolioDeadline", event.target.value)
                }
              />
            </label>
          </div>
        </div>

        <div className="request-preview">
          <span>예상 견적</span>
          <strong>{formatPrice(totalPrice)}원</strong>

          <ul>
            <li>
              <span>{currentType.label}</span>
              <b>{formatPrice(basePrice)}원</b>
            </li>

            {deadlinePrice > 0 && (
              <li>
                <span>{currentDeadline.label}</span>
                <b>{formatPrice(deadlinePrice)}원</b>
              </li>
            )}

            {form.extraDraft && (
              <li>
                <span>시안 추가</span>
                <b>{formatPrice(draftPrice)}원</b>
              </li>
            )}

            {form.extraRevision > 0 && (
              <li>
                <span>추가 수정 {form.extraRevision}회</span>
                <b>{formatPrice(revisionPrice)}원</b>
              </li>
            )}

            {form.extraIllustration && (
              <li>
                <span>추가 일러스트 작업</span>
                <b>문의</b>
              </li>
            )}

            {form.privateSample && (
              <li>
                <span>샘플 비공개</span>
                <b>{formatPrice(privatePrice)}원</b>
              </li>
            )}
          </ul>

          <div className="request-copy-box">
            <span>신청 양식 미리보기</span>
            <pre>{requestText}</pre>
          </div>

          <button type="button" onClick={copyRequest}>
            신청 양식 복사하기
          </button>
        </div>
      </div>
    </section>
  );
}

function App() {
  const [commissionOpen, setCommissionOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCommissionOpen(true);
    }, 700);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="page">
      <main className="wrap">
        <section className="top-commission-guide card">
          <p>
            해당 커미션은 구글시트와 웹을 이용하는 커미션 입니다 :D
            <br />
            구글시트를 사용한 노래책은 PC용이며 모바일로는 정상적으로 보이지 않을 수도 있습니다.
            <br />
            <span>
              *구글시트를 사용한 노래책은 화이트 모드, 다크모드, 모바일 기종, 소프트웨어 업데이트에 따라 발생하는 문제이니 참고하신 후 신청해주세요!
            </span>
          </p>
        </section>

        <section className="hero-profile">
          <div
            className="top-banner"
            style={{ "--mizi-banner-image": `url("${assetUrl("/banner.png")}")` }}
          />

          <div className="profile-section">
            <div className="avatar">
              <img src={assetUrl("/profile.png")} alt="profile" />
            </div>

            <div className="title-row">
              <span>✦･ﾟ</span>
              <h1>KIMMIZI</h1>
              <span>ﾟ･✦</span>
            </div>

            <p>Graphic Designer & HTML Designer</p>

            <div className="tag-row">
              <div className="soft-toggle">
                <span>#디자인</span>
              </div>

              <div className="soft-toggle">
                <span>#노래책</span>
              </div>

              <div className="soft-toggle">
                <span>#HTML</span>
              </div>

              <div
                className={`status-toggle ${
                  commissionOpen ? "is-on" : "is-off"
                }`}
              >
                <span>커미션</span>

                <label className="switch">
                  <input
                    type="checkbox"
                    checked={commissionOpen}
                    onChange={() => setCommissionOpen(!commissionOpen)}
                  />
                  <span className="slider">
                    <span className="switch-text">
                      {commissionOpen ? "ON" : "OFF"}
                    </span>
                  </span>
                </label>
              </div>
            </div>
          </div>
        </section>

        <section className="intro-card card">
          <div className="intro-chat">
            <MessageCircle size={30} />
          </div>

          <div className="intro-content">
            <p>
              안녕하세요. <strong>미지 MIZI</strong> 작가입니다. ⌯ ‘ ᵕ ‘ ⌯
              <br />
              그래픽 디자인과 상세 페이지 HTML을 작업하고 있습니다!
              <br />
              믿고 맡겨 주신 만큼 한 분 한 분 최선을 다해 작업하고 있습니다!
            </p>
          </div>

          <a
            className="movie-mark"
            href="https://x.com/KIM_MIZI_"
            target="_blank"
            rel="noreferrer"
            aria-label="링크로 이동"
          >
            ♡
          </a>
        </section>

        <section className="notice-wide card">
          <h2 className="section-title">
            <Bell size={20} />
            안내사항
          </h2>

          <ol>
            {notices.map((notice) => (
              <li key={notice}>{notice}</li>
            ))}
          </ol>
        </section>

        <section className="grid">
          <article className="card work-card process-wide">
            <h2 className="section-title">
              <ClipboardList size={20} />
              진행 과정
            </h2>

            <div className="step-grid">
              {steps.map(([icon, text], index) => (
                <div className="step" key={index}>
                  <div className="step-icon">{icon}</div>
                  <p>{text}</p>
                </div>
              ))}
            </div>

            <div className="period">⏱ 평균 작업 기간 3~14일</div>
          </article>

          <article className="card event-card">
            <h2 className="section-title">
              <Gift size={20} />
              작업 안내
            </h2>

            <div className="guide-grid">
              {guides.map((guide) => (
                <div className="guide-box" key={guide.number}>
                  <div className="guide-head">
                    <span className="guide-number">{guide.number}</span>
                    <h3>{guide.title}</h3>
                  </div>

                  <p>{guide.desc}</p>
                </div>
              ))}
            </div>
          </article>

          <article className="card price-card-box">
            <h2 className="section-title">
              <DollarSign size={20} />
              추가금 안내
            </h2>

            <div className="extra-fee-list">
              {fees.map((fee) => (
                <div
                  className={`extra-fee-item ${
                    fee.wide ? "extra-fee-item-wide" : ""
                  }`}
                  key={fee.title}
                >
                  <span>{fee.title}</span>
                  <b>{fee.price}</b>
                  <small>{fee.desc}</small>
                </div>
              ))}
            </div>

          </article>
        </section>

        <PortfolioSection />

        <ScheduleCalendar />

        <RequestForm />

        <section className="card collab-card">
          <div>
            <h2 className="section-title">
              <Users size={22} />
              MIZI 작가의 다른 커미션
            </h2>
            <p>* 배너 클릭 시 페이지가 이동됩니다.</p>
          </div>

          <div className="collab-banner">현재 준비 중</div>

          <strong>»</strong>
        </section>

        <p className="lucide-copyright">
          저작권 © 2026 Lucide Icons
        </p>
      </main>
    </div>
  );
}

export default App;
