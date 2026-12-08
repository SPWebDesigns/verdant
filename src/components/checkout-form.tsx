'use client';

import { useActionState, useState } from 'react';
import { placeOrder, type CheckoutState } from '@/app/actions';
import { SHIPPING_METHODS, totals, formatPrice, type ShippingMethod, type PricedLine } from '@/lib/pricing';
import { OrderSummary } from './order-summary';

const COUNTRIES = ['Argentina', 'United States', 'Spain', 'Mexico', 'Chile', 'Uruguay', 'Germany', 'United Kingdom'];

function Field({
  name,
  label,
  state,
  autoComplete,
  type = 'text',
  className = '',
}: {
  name: keyof NonNullable<CheckoutState['fieldErrors']>;
  label: string;
  state: CheckoutState;
  autoComplete?: string;
  type?: string;
  className?: string;
}) {
  const error = state.fieldErrors?.[name];
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <input
        name={name}
        type={type}
        autoComplete={autoComplete}
        defaultValue={state.values?.[name]}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
        className="field"
      />
      {error && <span id={`${name}-error`} className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

export function CheckoutForm({ lines }: { lines: PricedLine[] }) {
  const [state, action, pending] = useActionState(placeOrder, {});
  const [method, setMethod] = useState<ShippingMethod>((state.values?.shippingMethod as ShippingMethod) ?? 'standard');
  const t = totals(lines, method);

  return (
    <form action={action} noValidate className="grid gap-10 lg:grid-cols-[1fr_380px]">
      <div className="space-y-10">
        <fieldset className="space-y-4">
          <legend className="mb-4 font-display text-2xl font-medium">Contact</legend>
          <Field name="email" label="Email" type="email" autoComplete="email" state={state} />
        </fieldset>

        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-4 font-display text-2xl font-medium">Shipping address</legend>
          <Field name="name" label="Full name" autoComplete="name" state={state} className="sm:col-span-2" />
          <Field name="address" label="Street address" autoComplete="street-address" state={state} className="sm:col-span-2" />
          <Field name="city" label="City" autoComplete="address-level2" state={state} />
          <Field name="postalCode" label="Postal code" autoComplete="postal-code" state={state} />
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-sm font-medium">Country</span>
            <select name="country" defaultValue={state.values?.country ?? 'Argentina'} className="field" autoComplete="country-name">
              {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
        </fieldset>

        <fieldset>
          <legend className="mb-4 font-display text-2xl font-medium">Delivery</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {(Object.keys(SHIPPING_METHODS) as ShippingMethod[]).map((m) => {
              const cost = totals(lines, m).shipping;
              return (
                <label key={m} className="flex cursor-pointer items-start gap-3 rounded-2xl border border-ink/15 bg-white p-4 has-[:checked]:border-moss-900 has-[:checked]:bg-moss-50">
                  <input type="radio" name="shippingMethod" value={m} checked={method === m} onChange={() => setMethod(m)} className="mt-1 accent-moss-900" />
                  <span className="flex-1">
                    <span className="flex justify-between font-medium">
                      {SHIPPING_METHODS[m].label}
                      <span className="tabular-nums">{cost === 0 ? 'Free' : formatPrice(cost)}</span>
                    </span>
                    <span className="text-sm text-ink/55">{SHIPPING_METHODS[m].eta}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="rounded-2xl border border-dashed border-ink/20 p-4 text-sm text-ink/60">
          <strong className="text-ink">Payment:</strong> this is a demo store. Orders are recorded but no card is
          charged — a real deployment would hand off to a payment provider here.
        </div>
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <OrderSummary {...t}>
          {state.error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">{state.error}</p>}
          <button type="submit" className="btn-primary mt-6 w-full py-3" disabled={pending}>
            {pending ? 'Placing order…' : `Place order · ${formatPrice(t.total)}`}
          </button>
        </OrderSummary>
      </div>
    </form>
  );
}
