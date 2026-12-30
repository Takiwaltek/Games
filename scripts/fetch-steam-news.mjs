// Génère steam-new.json (nouveautés Steam) pour la page d'accueil.
// Exécuté pendant le déploiement Pages : l'API Steam bloque les requêtes navigateur (CORS).
import { writeFile } from 'node:fs/promises';

const BUILDING_TAGS = '1643,255534,7332,4328';
const SEARCH_URL = `https://store.steampowered.com/search/results/?query&start=0&count=40&sort_by=Released_DESC&tags=${encodeURIComponent(BUILDING_TAGS)}&category1=998&cc=fr&l=french&json=1`;
const MAX_ITEMS = 12;
const PREFERRED_PRICE_CENTS = 2000;
const MIN_PRICE_CENTS = 1000;
const OUTPUT = new URL('../steam-new.json', import.meta.url);

function formatPrice(item) {
    if (item.final_price === 0) return 'Gratuit';
    if (typeof item.final_price !== 'number') return '';
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: item.currency || 'EUR' })
        .format(item.final_price / 100);
}

function toEntry(item) {
    return {
        id: item.id,
        name: item.name,
        image: item.header_image || `https://cdn.cloudflare.steamstatic.com/steam/apps/${item.id}/header.jpg`,
        price: formatPrice(item),
        discount: item.discounted ? item.discount_percent : 0,
        url: `https://store.steampowered.com/app/${item.id}`,
    };
}

async function fetchConstructionReleases() {
    const response = await fetch(SEARCH_URL, { headers: { 'Accept-Language': 'fr-FR' } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const candidates = (data?.items ?? [])
        .map((item) => ({
            id: Number(item.logo?.match(/\/apps\/(\d+)\//)?.[1]),
            name: item.name?.replaceAll('&amp;', '&'),
        }))
        .filter((item) => Number.isInteger(item.id) && item.name);

    const details = await Promise.all(candidates.slice(0, 32).map(async ({ id }) => {
        const detailResponse = await fetch(`https://store.steampowered.com/api/appdetails?appids=${id}&cc=fr&l=french&filters=basic,price_overview`);
        if (!detailResponse.ok) return null;
        const payload = await detailResponse.json();
        const game = payload?.[id]?.data;
        if (!game?.steam_appid || game.type !== 'game') return null;
        const price = game.price_overview;
        if (!price || price.final < MIN_PRICE_CENTS) return null;
        return {
            type: 0,
            id: game.steam_appid,
            name: game.name,
            header_image: game.header_image,
            final_price: price.final,
            currency: price.currency,
            discounted: price.discount_percent > 0,
            discount_percent: price.discount_percent,
        };
    }));

    return details
        .filter(Boolean)
        .sort((a, b) => Number(b.final_price >= PREFERRED_PRICE_CENTS) - Number(a.final_price >= PREFERRED_PRICE_CENTS)
            || b.final_price - a.final_price)
        .slice(0, MAX_ITEMS)
        .map(toEntry);
}

const feed = { updated: new Date().toISOString(), items: [] };
try {
    feed.items = await fetchConstructionReleases();
    console.log(`${feed.items.length} nouveautés Steam de construction/gestion récupérées (priorité aux jeux de ${PREFERRED_PRICE_CENTS / 100} € ou plus).`);
} catch (error) {
    console.warn(`::warning::Nouveautés Steam indisponibles : ${error.message}`);
}

await writeFile(OUTPUT, JSON.stringify(feed, null, 2) + '\n', 'utf8');
