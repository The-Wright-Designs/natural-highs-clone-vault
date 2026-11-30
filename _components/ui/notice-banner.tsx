const SHOW_UNTIL = new Date("2027-01-05T23:59:59+02:00");

export default function NoticeBanner() {
  if (new Date() > SHOW_UNTIL) return null;

  return (
    <div className="bg-red px-5 py-3 text-center desktop:px-10">
      <p className="max-w-[1280px] mx-auto text-[14px] tablet:text-paragraph">
        All orders will be cut on{" "}
        <strong className="font-semibold whitespace-nowrap">
          1 &amp; 2 December
        </strong>{" "}
        and delivered on{" "}
        <strong className="font-semibold whitespace-nowrap">14 December</strong>
        . Orders received after these dates will be cut on{" "}
        <strong className="font-semibold whitespace-nowrap">
          22 &amp; 23 December
        </strong>{" "}
        and delivered on{" "}
        <strong className="font-semibold whitespace-nowrap">
          5 January 2027
        </strong>
        .
      </p>
    </div>
  );
}
