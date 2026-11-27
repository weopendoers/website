import type { APIRoute } from "astro";
import { campaignAssets } from "../../campaign";
import { renderCampaignArt } from "../../campaign-art";

export const getStaticPaths = () =>
  campaignAssets.map(({ id }) => ({ params: { asset: id }, props: { id } }));

export const GET: APIRoute = ({ props }) => renderCampaignArt(props.id);
