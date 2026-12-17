import { publicPages } from "../editorial";

export async function GET() {
  const entries = (await publicPages()).map(
    ({ url, title, summary, keywords }) => ({
      url,
      title,
      text: summary + " " + keywords,
    }),
  );
  return Response.json(entries);
}
