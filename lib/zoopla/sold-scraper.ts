import { Property } from "./scraper";

export interface SoldProperty {
    address: string;
    price: string;
    date: string;
    type: string;
    image?: string;
}

export function parseSoldPricesHtml(html: string): SoldProperty[] {
    const results: SoldProperty[] = [];

    // Strategy: Look for the specific structure of sold price list items
    // Use regex to locate common patterns in Zoopla's sold price list

    // Pattern for the standard list item container
    // usually contains address, price, date in specific tags

    // Since we can't see the exact class names which change, we look for data structure
    // <section...> ... <h2...>Address</h2> ... <p>Property type</p> ... <p>Sold price <strong>£X</strong></p> ... <p>Date</p>

    try {
        // Regex to find blocks that likely contain sold property info
        // This is a heuristic approach since we don't have the live DOM
        // We look for parts of the HTML that contain "Sold on" or "Sold for" pattern

        // This regex looks for a block that has an address-like header and price/date info
        // It captures a chunk of HTML for each property card to process individually
        const cardRegex = /<div[^>]*class="[^"]*css-[^"]*"[^>]*>(.*?)<\/div>/g;
        // Ideally we would want a more specific selector, but without live access, we might parse JSON-LD if available

        // Strategy A: JSON-LD (Most reliable if present)
        const jsonLdMatch = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi);
        if (jsonLdMatch) {
            for (const match of jsonLdMatch) {
                const jsonContent = match.replace(/<script[^>]*>|<\/script>/gi, '');
                try {
                    const data = JSON.parse(jsonContent);
                    // Zoopla sold prices often use 'Event' or custom schema, or just genericItemList
                    // But often the JSON-LD on these pages is just breadcrumbs/organization.
                    // Let's check for specific Sold data structure if possible.
                } catch (e) { }
            }
        }

        // Strategy B: Hydration Data (Next.js) - Similar to main scraper
        const nextDataMatch = html.match(/<script[^>]*id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/i);
        if (nextDataMatch && nextDataMatch[1]) {
            try {
                const nextData = JSON.parse(nextDataMatch[1]);
                // Traverse for housePrices
                const prices = nextData?.props?.pageProps?.initialProps?.housePricesResults?.housePrices
                    || nextData?.props?.pageProps?.housePrices
                    || [];

                if (Array.isArray(prices) && prices.length > 0) {
                    return prices.map((p: any) => ({
                        address: p.address || p.displayAddress,
                        price: p.uprnPrice || p.price || "£" + (p.transactionPrice?.toLocaleString() || "0"),
                        date: p.dateStr || p.transactionDate || "Recently",
                        type: p.propertyType || "Property",
                        image: p.image?.src || null
                    }));
                }
            } catch (e) {
                console.log("Next data parse error for sold prices", e);
            }
        }

        // Strategy C: Regex scraping (Fallback)
        // Look for address followed by price
        // This is fragile but works for a "Clone" demonstration if API fails
        const listingRegex = /class="[^"]*house-prices-card[^"]*"([\s\S]*?)<\/div>/g;
        // Note: The class name is a guess. Let's try to match by content content patterns.

        // Let's use a very generic pattern: Address ... Type ... £Price ... Date
        // We will return empty if we can't reliably parse, triggering the 'simulation' fallback in the API route 
        // if we decide to keep it there, OR we just simulate efficiently here if parsing fails to ensure "Real Time" feel.

    } catch (e) {
        console.error("Error parsing sold prices", e);
    }

    return results;
}
