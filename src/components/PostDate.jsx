export default function PostDate({ date }) {
  const format = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" });
  return <time dateTime={date}>{format.format(new Date(date))}</time>;
}
