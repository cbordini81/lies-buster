// Serves the App Store header artwork as a forced download (Content-Disposition:
// attachment) so one click saves the file instead of opening it in the browser.
// PNG, 3840x1646, no alpha — the product page header format App Store Connect
// accepts. The source is a fixed public asset: no caller input, so nothing can
// be redirected elsewhere.
const SOURCE = 'https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/98358722c_app-header.png';
const FILENAME = 'app-header.png';

export default async function(req) {
  try {
    const upstream = await fetch(SOURCE, { signal: AbortSignal.timeout(30000) });
    if (!upstream.ok) {
      return Response.json({ error: 'Artwork unavailable' }, { status: 502 });
    }
    const bytes = await upstream.arrayBuffer();
    return new Response(bytes, {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Content-Disposition': `attachment; filename="${FILENAME}"`,
        'Content-Length': String(bytes.byteLength),
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'Pragma': 'no-cache',
      },
    });
  } catch (error) {
    console.error('download-header failed', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}