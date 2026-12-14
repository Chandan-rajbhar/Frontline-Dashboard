import frontlineLogo from '@/assets/frontline-logo.png';
import { BarList } from '@/components/BarList';
import { Card } from '@/components/Card';

const COMPANY_PROFILE = [
  { label: 'Company name', value: 'Frontline Coins USA' },
  { label: 'Address', value: '3603 Gwynnbrook Avenue, Owings Mills, MD 21117' },
  { label: 'Phone', value: '(443) 324-3900' },
  { label: 'Email', value: 'info@frontlinecoinsusa.com' },
  { label: 'Support hours', value: '24/7' },
  { label: 'Service area', value: 'Nationwide and worldwide' },
];

const TEAM_ROLES = [
  { label: 'Admin', value: 2 },
  { label: 'Sales', value: 3 },
  { label: 'Designer', value: 2 },
  { label: 'Production', value: 2 },
  { label: 'Support', value: 1 },
];

export function SettingsPage() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Card title="Company profile">
        <div className="bg-white border border-line rounded-[6px] px-3 py-2 w-fit mb-3">
          <img
            src={frontlineLogo}
            alt="Frontline Coins USA official logo"
            className="h-14 w-auto object-contain"
          />
        </div>
        <dl className="divide-y divide-line">
          {COMPANY_PROFILE.map((row) => (
            <div
              key={row.label}
              className="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
            >
              <dt className="text-[13.5px] font-semibold text-mute">{row.label}</dt>
              <dd className="text-[14px] text-ink">{row.value}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card title="Roles">
        <BarList items={TEAM_ROLES} />
        <p className="text-[13px] text-mute mt-4 pt-3 border-t border-line">
          Note: WooCommerce and GoHighLevel integrations are currently placeholders and not yet
          connected to live external endpoints.
        </p>
      </Card>
    </div>
  );
}
