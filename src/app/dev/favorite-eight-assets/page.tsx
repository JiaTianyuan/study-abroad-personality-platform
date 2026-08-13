import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import {
  FAVORITE_EIGHT_CATEGORIES,
  FAVORITE_EIGHT_VISUAL_ASSETS,
  type FavoriteEightCategory,
} from "../../../content/favorite-eight";
import { isContentReviewEnabled } from "../content-review/availability";
import "./favorite-eight-assets.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Favorite Eight Assets · DEV ONLY", robots: { index: false, follow: false } };

const headings: Record<FavoriteEightCategory, readonly [string, string]> = {
  fruit: ["本命水果", "Fruit"], drink: ["本命饮料", "Drink"], punctuation: ["本命标点符号", "Punctuation"],
  animal: ["本命动物", "Animal"], flower: ["本命花", "Flower"], wakeUpTime: ["本命起床时间", "Wake-up Time"],
  weather: ["本命天气", "Weather"], season: ["本命季节", "Season"],
};

export default function FavoriteEightAssetsPage() {
  if (!isContentReviewEnabled()) notFound();
  return <main className="favorite-assets"><header><p>LOCAL DEVELOPMENT ONLY</p><h1>本命八大件像素资产库</h1><span>{FAVORITE_EIGHT_VISUAL_ASSETS.length} assets · exhaustive catalog registry</span></header>
    {FAVORITE_EIGHT_CATEGORIES.map((category) => { const assets=FAVORITE_EIGHT_VISUAL_ASSETS.filter((asset)=>asset.category===category);return <section key={category}><h2>{headings[category][0]} <small>{headings[category][1]} · {assets.length}</small></h2><div className="favorite-assets__grid">{assets.map((asset)=><article key={asset.visualKey}><Image src={`/api/dev/favorite-eight-assets/${asset.visualKey}`} width={160} height={160} alt={`${asset.labelZh} / ${asset.labelEn}`} unoptimized /><strong>{asset.labelZh}</strong><span>{asset.labelEn}</span><code>{asset.visualKey}</code></article>)}</div></section>;})}
  </main>;
}
