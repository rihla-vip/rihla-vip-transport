import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { buttonPrimary } from "@/components/button-styles";
import { Container } from "@/components/container";
import { WhatsAppLink } from "@/components/whatsapp-link";
import {
  formatPrice,
  getRates,
  getRatesForVehicle,
  getSiteForLocale,
  getVehiclesForLocale,
} from "@/lib/content";
import { localizeHref, type Locale } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import type { SiteContent, VehicleRates } from "@/lib/types";
import { inquiryLink } from "@/lib/whatsapp";

/** A price, with the earlier price struck through when there is one. */
function Price({
  site,
  rates,
  route,
  stacked = false,
}: {
  site: SiteContent;
  rates: VehicleRates;
  route: string;
  stacked?: boolean;
}) {
  const previous = rates.previousPrices[route];
  return (
    <span className={`inline-flex gap-x-2 ${stacked ? "flex-col items-end" : "flex-wrap items-baseline"}`}>
      <bdi className="whitespace-nowrap">{formatPrice(site, rates.prices[route])}</bdi>
      {previous ? (
        <s className="whitespace-nowrap text-xs font-normal text-mist-dim">
          <span className="sr-only">{site.rates.previousPriceLabel} </span>
          <bdi>{formatPrice(site, previous)}</bdi>
        </s>
      ) : null}
    </span>
  );
}

/** The featured route's price, for the bottom of a vehicle card. */
export function FeaturedRate({ site, vehicleId }: { site: SiteContent; vehicleId: string }) {
  const rates = getRatesForVehicle(vehicleId);
  if (!rates) return null;
  const route = getRates().featuredRoute;
  return (
    <div className="mt-4 border-t border-ivory/10 pt-4">
      <p className="text-xs text-mist-dim">{site.rates.routes[route]}</p>
      <p className="mt-1 text-lg font-semibold text-gold">
        <Price site={site} rates={rates} route={route} />
      </p>
    </div>
  );
}

/** Every route's price for one vehicle, for the vehicle page. */
export function VehicleRatesTable({ site, vehicleId }: { site: SiteContent; vehicleId: string }) {
  const rates = getRatesForVehicle(vehicleId);
  if (!rates) return null;
  return (
    <div className="mt-10 max-w-xl">
      <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-gold rtl:tracking-normal">
        {site.rates.vehicleRatesTitle}
      </h2>
      <table className="mt-4 w-full text-sm">
        <tbody>
          {getRates().routes.map((route) => (
            <tr key={route} className="border-b border-ivory/10">
              <th scope="row" className="py-3 pe-4 text-start font-normal text-mist">
                {site.rates.routes[route]}
              </th>
              <td className="py-3 text-end font-semibold text-ivory tabular-nums">
                <Price site={site} rates={rates} route={route} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function vehicleColumns(locale: Locale) {
  return getVehiclesForLocale(locale).flatMap((vehicle) => {
    const rates = getRatesForVehicle(vehicle.id);
    return rates ? [{ vehicle, rates }] : [];
  });
}

/** Home page section: every route against every vehicle. */
export async function Rates() {
  const locale = await getLocale();
  const site = getSiteForLocale(locale);
  const columns = vehicleColumns(locale);
  if (columns.length === 0) return null;
  const lines = site.rates.title.split("\n").filter((line) => line.length > 0);
  const link = inquiryLink(site.whatsappNumber, site.messages.general);

  return (
    <section id={site.rates.id} className="pb-16 lg:pb-24" aria-labelledby="rates-title">
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold rtl:tracking-normal">
              — {site.rates.eyebrow}
            </p>
            <h2
              id="rates-title"
              className="mt-4 text-[clamp(2.4rem,4.5vw,3.75rem)] font-medium leading-[0.98] tracking-[-0.04em]"
            >
              {lines.map((line, index) => (
                <span
                  key={`${line}-${index}`}
                  className={`block ${index === lines.length - 1 ? "text-gold" : "text-ivory"}`}
                >
                  {line}
                </span>
              ))}
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-mist">{site.rates.intro}</p>
        </div>
        <div className="mt-10 overflow-x-auto rounded-2xl border border-ivory/10">
          <table className="w-full text-sm">
            <caption className="sr-only">{lines.join(" ")}</caption>
            <thead className="bg-surface">
              <tr>
                <th
                  scope="col"
                  className="px-3 py-4 text-start text-xs font-semibold uppercase tracking-[0.16em] text-gold sm:px-5 rtl:tracking-normal"
                >
                  {site.rates.routeLabel}
                </th>
                {columns.map(({ vehicle }) => (
                  <th
                    key={vehicle.id}
                    scope="col"
                    className="px-3 py-4 text-end text-xs font-semibold uppercase tracking-[0.12em] sm:px-5 rtl:tracking-normal"
                  >
                    <Link
                      href={localizeHref(locale, `/fleet/${vehicle.id}`)}
                      className="text-ivory transition-colors hover:text-gold"
                    >
                      {vehicle.shortName}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {getRates().routes.map((route) => (
                <tr key={route} className="border-t border-ivory/10">
                  <th
                    scope="row"
                    className="px-3 py-3.5 text-start font-medium text-ivory sm:px-5"
                  >
                    {site.rates.routes[route]}
                  </th>
                  {columns.map(({ vehicle, rates }) => (
                    <td
                      key={vehicle.id}
                      className="px-3 py-3.5 text-end text-ivory tabular-nums sm:px-5"
                    >
                      <Price site={site} rates={rates} route={route} stacked />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <WhatsAppLink
          href={link.href}
          external={link.external}
          label={link.external ? site.rates.bookLabel : site.ui.whatsappUnavailable}
          className={`${buttonPrimary} mt-8 h-12 px-6`}
        >
          {site.rates.bookLabel}
          <ArrowRight aria-hidden="true" className="h-4 w-4 rtl:rotate-180" strokeWidth={1.75} />
        </WhatsAppLink>
      </Container>
    </section>
  );
}
