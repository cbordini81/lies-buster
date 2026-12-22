// Forced-download endpoint for the App Store Connect artwork. Each preset is a
// fixed public file this app uploaded: the response is served as an attachment
// with the exact filename Apple should see, so a click saves the PNG instead of
// opening it. Only the presets below can be requested — no caller-supplied URL.
const ASSETS: Record<string, { url: string; filename: string }> = {
  'ipad-1': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/e02358956_lies-buster-ipad-art-4.png',
    filename: 'ipad-1-lies-buster-2064x2752.png',
  },
  'ipad-2': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/b528fbb57_lies-buster-ipad-art-5.png',
    filename: 'ipad-2-lies-buster-2064x2752.png',
  },
  'ipad-3': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/42c8ac324_lies-buster-ipad-art-6.png',
    filename: 'ipad-3-lies-buster-2064x2752.png',
  },
  'ipad-4': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/3a1ab418d_lies-buster-ipad-art-7.png',
    filename: 'ipad-4-lies-buster-2064x2752.png',
  },
  'ipad-5': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/87b13b8f3_lies-buster-ipad-art-8.png',
    filename: 'ipad-5-lies-buster-2064x2752.png',
  },
  'ipad-6': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/dbb5b0192_lies-buster-ipad-art-9.png',
    filename: 'ipad-6-lies-buster-2064x2752.png',
  },
  header: {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/1e01c5a94_lies-buster-header.png',
    filename: '1-lies-buster-header-3840x1646.png',
  },
  'shot-1': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/379621f73_lies-buster-1179x2556-1.png',
    filename: '2-lies-buster-screenshot-1-1179x2556.png',
  },
  'shot-2': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/10e28c4a4_lies-buster-1179x2556-2.png',
    filename: '3-lies-buster-screenshot-2-1179x2556.png',
  },
  'shot-3': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/d56556ee6_lies-buster-1179x2556-3.png',
    filename: '4-lies-buster-screenshot-3-1179x2556.png',
  },
  'shot-4': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/475aa3b82_lies-buster-phone-art-4.png',
    filename: '5-lies-buster-screenshot-4-1179x2556.png',
  },
  'shot-5': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/0b2ab08bf_lies-buster-phone-art-5.png',
    filename: '6-lies-buster-screenshot-5-1179x2556.png',
  },
  'shot-6': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/bf11f80fd_lies-buster-phone-art-6.png',
    filename: '7-lies-buster-screenshot-6-1179x2556.png',
  },
  'shot-7': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/1a95a9d41_lies-buster-phone-art-7.png',
    filename: '8-lies-buster-screenshot-7-1179x2556.png',
  },
  'shot-8': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/872009746_lies-buster-phone-art-8.png',
    filename: '9-lies-buster-screenshot-8-1179x2556.png',
  },
  'shot-9': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/89e412fff_lies-buster-phone-art-9.png',
    filename: '10-lies-buster-screenshot-9-1179x2556.png',
  },
  search: {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/a8ef8094c_lies-buster-search-results-3840x2160.png',
    filename: '11-lies-buster-search-results-3840x2160.png',
  },
  // iPhone 6.5" display — same cards, second phone slot
  'duo-1': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/caa6216f1_lies-buster-duo-1.png',
    filename: '12-lies-buster-iphone65-1-1242x2688.png',
  },
  'duo-2': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/a20ff9892_lies-buster-duo-2.png',
    filename: '13-lies-buster-iphone65-2-1242x2688.png',
  },
  'duo-3': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/6d2e53e24_lies-buster-duo-3.png',
    filename: '14-lies-buster-iphone65-3-1242x2688.png',
  },
  'duo-4': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/967e66db6_lies-buster-duo-4.png',
    filename: '15-lies-buster-iphone65-4-1242x2688.png',
  },
  'duo-5': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/d6d046c22_lies-buster-duo-5.png',
    filename: '16-lies-buster-iphone65-5-1242x2688.png',
  },
  'duo-6': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/99d48d706_lies-buster-duo-6.png',
    filename: '17-lies-buster-iphone65-6-1242x2688.png',
  },
  // iPad 11-inch
  'ipad11-1': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/1e77e2629_lies-buster-ipad11-1.png',
    filename: 'ipad11-1-lies-buster-1668x2388.png',
  },
  'ipad11-2': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/c200b44b1_lies-buster-ipad11-2.png',
    filename: 'ipad11-2-lies-buster-1668x2388.png',
  },
  'ipad11-3': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/3e9f0f683_lies-buster-ipad11-3.png',
    filename: 'ipad11-3-lies-buster-1668x2388.png',
  },
  'ipad11-4': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/9dbaaee3c_lies-buster-ipad11-4.png',
    filename: 'ipad11-4-lies-buster-1668x2388.png',
  },
  'ipad11-5': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/1da66c6b5_lies-buster-ipad11-5.png',
    filename: 'ipad11-5-lies-buster-1668x2388.png',
  },
  'ipad11-6': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/537357081_lies-buster-ipad11-6.png',
    filename: 'ipad11-6-lies-buster-1668x2388.png',
  },
  // Foldable — inner (unfolded) display, 2007 x 2853
  'foldin-1': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/1e547d24f_lies-buster-foldin-1.png',
    filename: 'fold-inner-1-2007x2853.png',
  },
  'foldin-2': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/b34f5a92e_lies-buster-foldin-2.png',
    filename: 'fold-inner-2-2007x2853.png',
  },
  'foldin-3': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/6674d467b_lies-buster-foldin-3.png',
    filename: 'fold-inner-3-2007x2853.png',
  },
  'foldin-4': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/7ac3f2369_lies-buster-foldin-4.png',
    filename: 'fold-inner-4-2007x2853.png',
  },
  'foldin-5': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/a2201f9bc_lies-buster-foldin-5.png',
    filename: 'fold-inner-5-2007x2853.png',
  },
  'foldin-6': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/eeb191078_lies-buster-foldin-6.png',
    filename: 'fold-inner-6-2007x2853.png',
  },
  // Foldable — outer (cover) display, 1398 x 2034
  'foldout-1': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/403641b6a_lies-buster-foldout-1.png',
    filename: 'fold-outer-1-1398x2034.png',
  },
  'foldout-2': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/4858b1089_lies-buster-foldout-2.png',
    filename: 'fold-outer-2-1398x2034.png',
  },
  'foldout-3': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/4806ed13d_lies-buster-foldout-3.png',
    filename: 'fold-outer-3-1398x2034.png',
  },
  'foldout-4': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/4d27b7c31_lies-buster-foldout-4.png',
    filename: 'fold-outer-4-1398x2034.png',
  },
  'foldout-5': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/1e337137d_lies-buster-foldout-5.png',
    filename: 'fold-outer-5-1398x2034.png',
  },
  'foldout-6': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/146024282_lies-buster-foldout-6.png',
    filename: 'fold-outer-6-1398x2034.png',
  },
  // Dial cards — iPhone 6.1" / 6.3", portrait 1179 x 2556
  'd61-1': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/c325ef997_lies-buster-d61-1.png',
    filename: 'dial-1-1179x2556.png',
  },
  'd61-2': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/ab1409948_lies-buster-d61-2.png',
    filename: 'dial-2-1179x2556.png',
  },
  'd61-3': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/6917be98a_lies-buster-d61-3.png',
    filename: 'dial-3-1179x2556.png',
  },
  'd61-4': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/31b9885b3_lies-buster-d61-4.png',
    filename: 'dial-4-1179x2556.png',
  },
  'd61-5': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/bcb805faa_lies-buster-d61-5.png',
    filename: 'dial-5-1179x2556.png',
  },
  'd61-6': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/b1a332b81_lies-buster-d61-6.png',
    filename: 'dial-6-1179x2556.png',
  },
  // Phone-drama cards — 1179 x 2556
  'd61-7': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/15586b28b_lies-buster-d61-7.png',
    filename: 'drama-1-1179x2556.png',
  },
  'd61-8': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/0865255e4_lies-buster-d61-8.png',
    filename: 'drama-2-1179x2556.png',
  },
  'd61-9': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/80bf3e2c6_lies-buster-d61-9.png',
    filename: 'drama-3-1179x2556.png',
  },
  // Dial cards — portrait 1206 x 2622
  'd63-1': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/00486c9ee_lies-buster-d63-1.png',
    filename: 'dial-1-1206x2622.png',
  },
  'd63-2': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/e25c38ea9_lies-buster-d63-2.png',
    filename: 'dial-2-1206x2622.png',
  },
  'd63-3': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/3e8f20bed_lies-buster-d63-3.png',
    filename: 'dial-3-1206x2622.png',
  },
  'd63-4': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/9680f4577_lies-buster-d63-4.png',
    filename: 'dial-4-1206x2622.png',
  },
  'd63-5': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/aa5885683_lies-buster-d63-5.png',
    filename: 'dial-5-1206x2622.png',
  },
  'd63-6': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/b69b8d350_lies-buster-d63-6.png',
    filename: 'dial-6-1206x2622.png',
  },
  // Phone-drama cards — 1206 x 2622
  'd63-7': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/65aeb66b0_lies-buster-d63-7.png',
    filename: 'drama-1-1206x2622.png',
  },
  'd63-8': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/9423dc9b3_lies-buster-d63-8.png',
    filename: 'drama-2-1206x2622.png',
  },
  'd63-9': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/1ff7a5b0d_lies-buster-d63-9.png',
    filename: 'drama-3-1206x2622.png',
  },
  // Dial cards — landscape 2556 x 1179
  'dland-1': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/6b0f318b0_lies-buster-dland-1.png',
    filename: 'dial-land-1-2556x1179.png',
  },
  'dland-2': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/a15f2fee7_lies-buster-dland-2.png',
    filename: 'dial-land-2-2556x1179.png',
  },
  // Dial cards — landscape 2622 x 1206
  'dlandb-1': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/cbae0105d_lies-buster-dlandb-1.png',
    filename: 'dial-land-1-2622x1206.png',
  },
  'dlandb-2': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/811ed4d5e_lies-buster-dlandb-2.png',
    filename: 'dial-land-2-2622x1206.png',
  },
  // The card that goes first. The App Store search result shows screenshot 1
  // cropped down to a narrow band across the middle of the phone, so on the
  // poster screenshots the headline was sliced through and read as a fragment.
  // This card keeps its whole message inside that band.
  'card-1206': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/efae6ff3e_lies-buster-search-card-1206x2622.png',
    filename: '1-lies-buster-card-1206x2622.png',
  },
  'card-1320': {
    url: 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/552d13d02_lies-buster-search-card-1320x2868.png',
    filename: '1-lies-buster-card-1320x2868.png',
  },
};

export default async function (req: Request) {
  try {
    const url = new URL(req.url);
    let name = url.searchParams.get('a') || url.searchParams.get('name') || '';
    if (!name && req.method === 'POST') {
      const body = await req.json().catch(() => ({}));
      name = body?.a || body?.name || '';
    }

    const asset = ASSETS[name];
    if (!asset) {
      return Response.json({ error: 'Unknown asset', available: Object.keys(ASSETS) }, { status: 404 });
    }

    const upstream = await fetch(asset.url, { signal: AbortSignal.timeout(30000) });
    if (!upstream.ok) {
      return Response.json({ error: 'Artwork unavailable' }, { status: 502 });
    }
    const bytes = await upstream.arrayBuffer();

    return new Response(bytes, {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Content-Disposition': `attachment; filename="${asset.filename}"`,
        'Content-Length': String(bytes.byteLength),
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    });
  } catch (error) {
    console.error('app-store-pack failed', error);
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
}