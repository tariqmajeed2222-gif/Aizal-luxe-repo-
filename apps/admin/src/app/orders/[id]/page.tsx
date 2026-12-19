'use client';
import { use, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Check, CreditCard, Truck, RotateCcw, Package, MapPin, Clock, User, Mail, Phone, FileText } from 'lucide-react';
import { api } from '@/lib/api';
import type { Order } from '@/lib/types';
import { formatPrice, formatDate, formatDateTime, cn, titleCase } from '@/lib/utils';
import { Badge, Button, Field, Input, Modal, PageHeader, Select, Spinner, statusTone, Textarea } from '@/components/ui';

const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURNED', 'REFUNDED'];
const SHIP_STATUSES = ['PENDING', 'PACKED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED', 'RETURNED'];
const RETURN_STATUSES = ['REQUESTED', 'APPROVED', 'REJECTED', 'RECEIVED', 'REFUNDED', 'COMPLETED'];

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusModal, setStatusModal] = useState(false);
  const [payModal, setPayModal] = useState(false);
  const [shipModal, setShipModal] = useState(false);
  const [shipUpdate, setShipUpdate] = useState<Order['shipment'] | null>(null);
  const [returnUpdate, setReturnUpdate] = useState<any | null>(null);
  const [form, setForm] = useState({ status: '', note: '', adminNote: '' });
  const [payForm, setPayForm] = useState({ status: '' });
  const [shipForm, setShipForm] = useState({ carrier: 'Aizal Express', trackingNumber: '', estimatedDelivery: '' });
  const [shipStatus, setShipStatus] = useState({ status: 'IN_TRANSIT', location: '', note: '' });
  const [returnStatus, setReturnStatus] = useState({ status: 'APPROVED', adminNote: '' });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try { setOrder(await api<Order>(`/admin/orders/${id}`)); } catch { router.replace('/orders'); }
    finally { setLoading(false); }
  }, [id, router]);
  useEffect(() => { load(); }, [load]);

  if (loading) return <div className="flex justify-center py-24"><Spinner className="h-6 w-6 text-wine" /></div>;
  if (!order) return null;

  const updateStatus = async () => {
    setSaving(true);
    try { await api(`/admin/orders/${order.id}/status`, { method: 'PATCH', body: JSON.stringify({ status: form.status || order.status, note: form.note, adminNote: form.adminNote }) }); setStatusModal(false); await load(); }
    catch (e: any) { alert(e.message); } finally { setSaving(false); }
  };
  const updatePayment = async () => {
    setSaving(true);
    try { await api(`/admin/orders/${order.id}/payment`, { method: 'PATCH', body: JSON.stringify(payForm) }); setPayModal(false); await load(); }
    catch (e: any) { alert(e.message); } finally { setSaving(false); }
  };
  const createShipment = async () => {
    setSaving(true);
    try { await api(`/admin/orders/${order.id}/shipment`, { method: 'POST', body: JSON.stringify(shipForm) }); setShipModal(false); await load(); }
    catch (e: any) { alert(e.message); } finally { setSaving(false); }
  };
  const updateShipment = async () => {
    if (!shipUpdate) return;
    setSaving(true);
    try { await api(`/admin/shipments/${shipUpdate.id}`, { method: 'PATCH', body: JSON.stringify(shipStatus) }); setShipUpdate(null); await load(); }
    catch (e: any) { alert(e.message); } finally { setSaving(false); }
  };
  const updateReturn = async () => {
    if (!returnUpdate) return;
    setSaving(true);
    try { await api(`/admin/returns/${returnUpdate.id}`, { method: 'PATCH', body: JSON.stringify(returnStatus) }); setReturnUpdate(null); await load(); }
    catch (e: any) { alert(e.message); } finally { setSaving(false); }
  };

  return (
    <div>
      <Link href="/orders" className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-stone hover:text-ink"><ArrowLeft className="h-3.5 w-3.5" /> Back to Orders</Link>
      <PageHeader title={order.orderNumber} subtitle={`Placed ${formatDateTime(order.createdAt)}`} actions={<><Button variant="outline" onClick={() => { setPayForm({ status: order.paymentStatus }); setPayModal(true); }}><CreditCard className="h-4 w-4" /> Payment</Button><Button onClick={() => { setForm({ status: order.status, note: '', adminNote: order.adminNote || '' }); setStatusModal(true); }}><Package className="h-4 w-4" /> Update Status</Button></>} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-admin p-4"><p className="text-[10px] font-semibold uppercase tracking-wide text-stone">Order Status</p><div className="mt-2"><Badge tone={statusTone(order.status)}>{order.status}</Badge></div></div>
        <div className="card-admin p-4"><p className="text-[10px] font-semibold uppercase tracking-wide text-stone">Payment</p><div className="mt-2 flex items-center gap-2"><Badge tone={statusTone(order.paymentStatus)}>{order.paymentStatus}</Badge><span className="text-[11px] text-stone">{order.paymentMethod}</span></div></div>
        <div className="card-admin p-4"><p className="text-[10px] font-semibold uppercase tracking-wide text-stone">Fulfilment</p><div className="mt-2">{order.shipment ? <button onClick={() => { setShipUpdate(order.shipment!); setShipStatus({ status: 'IN_TRANSIT', location: '', note: '' }); }} className="flex items-center gap-1.5 text-xs font-medium text-wine hover:underline"><Truck className="h-3.5 w-3.5" /> {order.shipment.status}</button> : <Button size="sm" variant="outline" onClick={() => setShipModal(true)}><Truck className="h-3 w-3" /> Create Shipment</Button>}</div></div>
        <div className="card-admin p-4"><p className="text-[10px] font-semibold uppercase tracking-wide text-stone">Total</p><p className="mt-1.5 font-display text-2xl">{formatPrice(order.grandTotal)}</p></div>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-5">
          <div className="card-admin overflow-hidden">
            <div className="border-b border-ink/[0.06] px-5 py-4"><h2 className="font-display text-xl">Order Items</h2></div>
            <div className="overflow-x-auto">
              <table className="table-admin w-full min-w-[520px]">
                <thead><tr className="bg-ink/[0.015]"><th>Item</th><th>Size</th><th>SKU</th><th>Qty</th><th className="text-right">Price</th></tr></thead>
                <tbody>
                  {order.items.map((i) => (
                    <tr key={i.id}>
                      <td><div className="flex items-center gap-3"><div className="h-12 w-10 shrink-0 overflow-hidden rounded bg-ivory">{i.image && <img src={i.image} alt="" className="h-full w-full object-cover" />}</div><span className="font-medium">{i.name}</span></div></td>
                      <td><span className="rounded border border-ink/10 px-1.5 py-0.5 text-[11px]">{i.size}</span></td>
                      <td className="text-[11px] text-stone">{i.sku}</td>
                      <td>{i.quantity}</td>
                      <td className="text-right font-medium">{formatPrice(i.totalPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-ink/[0.06] px-5 py-4">
              <dl className="ml-auto max-w-xs space-y-1.5 text-sm">
                <div className="flex justify-between"><dt className="text-stone">Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
                {Number(order.discountTotal) > 0 && <div className="flex justify-between text-emerald-700"><dt>Discount {order.couponCode && <span className="font-mono text-[11px]">({order.couponCode})</span>}</dt><dd>− {formatPrice(order.discountTotal)}</dd></div>}
                <div className="flex justify-between"><dt className="text-stone">Shipping</dt><dd>{formatPrice(order.shippingTotal)}</dd></div>
                <div className="flex justify-between border-t border-ink/10 pt-2 font-display text-lg"><dt>Total</dt><dd>{formatPrice(order.grandTotal)}</dd></div>
              </dl>
            </div>
          </div>

          {order.shipment && (
            <div className="card-admin p-5">
              <div className="flex items-center justify-between"><div><h2 className="font-display text-xl">Shipment Tracking</h2><p className="mt-0.5 text-xs text-stone">{order.shipment.carrier} · {order.shipment.trackingNumber}</p></div><Button size="sm" variant="outline" onClick={() => { setShipUpdate(order.shipment!); setShipStatus({ status: 'IN_TRANSIT', location: '', note: '' }); }}>Update Shipment</Button></div>
              <ol className="mt-5 space-y-0">
                {order.shipment.events.map((ev, i) => (
                  <li key={ev.id} className="relative flex gap-3 pb-5 last:pb-0">
                    {i < order.shipment!.events.length - 1 && <span className="absolute left-[7px] top-4 h-full w-px bg-ink/15" />}
                    <span className={cn('relative z-10 mt-1 h-3.5 w-3.5 shrink-0 rounded-full border-2', i === order.shipment!.events.length - 1 ? 'border-wine bg-wine' : 'border-ink/25 bg-white')} />
                    <div><p className="text-[13px] font-medium">{titleCase(ev.status)}</p><p className="text-[11px] text-stone">{ev.note}{ev.location ? ` · ${ev.location}` : ''}</p><p className="text-[10px] text-stone/70">{formatDateTime(ev.createdAt)}</p></div>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {order.returnRequests && order.returnRequests.length > 0 && (
            <div className="card-admin p-5">
              <h2 className="font-display text-xl">Return Requests</h2>
              <div className="mt-4 space-y-3">
                {order.returnRequests.map((r) => (
                  <div key={r.id} className="rounded-lg border border-ink/[0.08] p-3.5">
                    <div className="flex items-center justify-between"><div><p className="text-[13px] font-medium">{r.returnNumber}</p><p className="text-[11px] text-stone">{r.reason}</p></div><Badge tone={statusTone(r.status)}>{r.status}</Badge></div>
                    {r.description && <p className="mt-2 text-xs text-stone">{r.description}</p>}
                    {r.adminNote && <p className="mt-1 text-[11px] italic text-stone">Admin: {r.adminNote}</p>}
                    <div className="mt-3 flex gap-2"><Button size="sm" variant="outline" onClick={() => { setReturnUpdate(r); setReturnStatus({ status: r.status, adminNote: r.adminNote || '' }); }}><RotateCcw className="h-3 w-3" /> Manage Return</Button></div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div className="card-admin p-5">
            <h2 className="font-display text-xl">Customer</h2>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center gap-2.5"><User className="h-4 w-4 text-stone" /><span>{order.user ? `${order.user.firstName} ${order.user.lastName}` : 'Guest checkout'}</span></div>
              <div className="flex items-center gap-2.5"><Mail className="h-4 w-4 text-stone" /><span className="truncate text-xs">{order.user?.email || order.guestEmail}</span></div>
              {(order.user?.phone || order.guestPhone) && <div className="flex items-center gap-2.5"><Phone className="h-4 w-4 text-stone" /><span className="text-xs">{order.user?.phone || order.guestPhone}</span></div>}
              {order.user && <Link href={`/customers/${order.user.id}`} className="inline-block text-xs font-medium text-wine hover:underline">View customer profile →</Link>}
            </div>
          </div>

          <div className="card-admin p-5">
            <h2 className="flex items-center gap-2 font-display text-xl"><MapPin className="h-4 w-4 text-stone" /> Shipping Address</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-stone">{order.shippingAddress}</p>
          </div>

          {order.customerNote && <div className="card-admin p-5"><h2 className="flex items-center gap-2 font-display text-xl"><FileText className="h-4 w-4 text-stone" /> Customer Note</h2><p className="mt-2 text-sm text-stone">{order.customerNote}</p></div>}
          {order.adminNote && <div className="card-admin p-5"><h2 className="font-display text-xl">Admin Note</h2><p className="mt-2 text-sm text-stone">{order.adminNote}</p></div>}

          <div className="card-admin p-5">
            <h2 className="font-display text-xl">Timeline</h2>
            <ol className="mt-4 space-y-0">
              {order.statusHistory?.map((h, i) => (
                <li key={h.id} className="relative flex gap-3 pb-4 last:pb-0">
                  {i < (order.statusHistory?.length || 0) - 1 && <span className="absolute left-[7px] top-4 h-full w-px bg-ink/15" />}
                  <span className="relative z-10 mt-1 h-3.5 w-3.5 shrink-0 rounded-full border-2 border-wine bg-wine" />
                  <div><p className="text-[12px] font-medium">{titleCase(h.status)}</p><p className="text-[11px] text-stone">{h.note}</p><p className="text-[10px] text-stone/70">{formatDateTime(h.createdAt)}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      <Modal open={statusModal} onClose={() => setStatusModal(false)} title="Update Order Status" description={order.orderNumber} footer={<><Button variant="outline" onClick={() => setStatusModal(false)}>Cancel</Button><Button onClick={updateStatus} disabled={saving}>{saving ? 'Saving…' : 'Update Order'}</Button></>}>
        <div className="space-y-4">
          <Field label="Order Status"><Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>{ORDER_STATUSES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}</Select></Field>
          <Field label="Status Note (visible in timeline)"><Input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="e.g. Dispatched from Lahore atelier" /></Field>
          <Field label="Internal Admin Note"><Textarea value={form.adminNote} onChange={(e) => setForm({ ...form, adminNote: e.target.value })} placeholder="Only visible to staff" /></Field>
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-[11px] text-amber-800">Cancelling an order restocks inventory and refunds paid amounts automatically.</p>
        </div>
      </Modal>

      <Modal open={payModal} onClose={() => setPayModal(false)} title="Manage Payment" description={order.orderNumber} size="sm" footer={<><Button variant="outline" onClick={() => setPayModal(false)}>Cancel</Button><Button onClick={updatePayment} disabled={saving}>{saving ? 'Saving…' : 'Update Payment'}</Button></>}>
        <div className="space-y-4">
          <div className="rounded-lg bg-ink/[0.03] p-3 text-xs text-stone">Amount: <span className="font-semibold text-ink">{formatPrice(order.payment?.amount || order.grandTotal)}</span> · Method: {order.paymentMethod}{order.payment?.transactionId && <span className="block">Txn: {order.payment.transactionId}</span>}</div>
          <Field label="Payment Status"><Select value={payForm.status} onChange={(e) => setPayForm({ status: e.target.value })}>{['PENDING', 'PAID', 'FAILED', 'REFUNDED', 'PARTIALLY_REFUNDED'].map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}</Select></Field>
        </div>
      </Modal>

      <Modal open={shipModal} onClose={() => setShipModal(false)} title="Create Shipment" description={order.orderNumber} footer={<><Button variant="outline" onClick={() => setShipModal(false)}>Cancel</Button><Button onClick={createShipment} disabled={saving}>{saving ? 'Creating…' : 'Create Shipment'}</Button></>}>
        <div className="space-y-4">
          <Field label="Carrier"><Input value={shipForm.carrier} onChange={(e) => setShipForm({ ...shipForm, carrier: e.target.value })} /></Field>
          <Field label="Tracking Number" hint="Leave blank to auto-generate"><Input value={shipForm.trackingNumber} onChange={(e) => setShipForm({ ...shipForm, trackingNumber: e.target.value })} placeholder="Auto-generated" /></Field>
          <Field label="Estimated Delivery"><Input type="date" value={shipForm.estimatedDelivery} onChange={(e) => setShipForm({ ...shipForm, estimatedDelivery: e.target.value })} /></Field>
          <p className="rounded-lg bg-ink/[0.03] px-3 py-2 text-[11px] text-stone">Creating a shipment marks the order as SHIPPED and notifies the customer with tracking details.</p>
        </div>
      </Modal>

      <Modal open={!!shipUpdate} onClose={() => setShipUpdate(null)} title="Update Shipment" description={shipUpdate?.trackingNumber} size="sm" footer={<><Button variant="outline" onClick={() => setShipUpdate(null)}>Cancel</Button><Button onClick={updateShipment} disabled={saving}>{saving ? 'Saving…' : 'Update Tracking'}</Button></>}>
        <div className="space-y-4">
          <Field label="Shipment Status"><Select value={shipStatus.status} onChange={(e) => setShipStatus({ ...shipStatus, status: e.target.value })}>{SHIP_STATUSES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}</Select></Field>
          <Field label="Location"><Input value={shipStatus.location} onChange={(e) => setShipStatus({ ...shipStatus, location: e.target.value })} placeholder="e.g. Karachi Hub" /></Field>
          <Field label="Note"><Input value={shipStatus.note} onChange={(e) => setShipStatus({ ...shipStatus, note: e.target.value })} placeholder="e.g. Out for delivery" /></Field>
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-[11px] text-emerald-800">Marking as DELIVERED updates the order, completes COD payment and appends a tracking event.</p>
        </div>
      </Modal>

      <Modal open={!!returnUpdate} onClose={() => setReturnUpdate(null)} title="Manage Return" description={returnUpdate?.returnNumber} size="sm" footer={<><Button variant="outline" onClick={() => setReturnUpdate(null)}>Cancel</Button><Button onClick={updateReturn} disabled={saving}>{saving ? 'Saving…' : 'Update Return'}</Button></>}>
        <div className="space-y-4">
          <Field label="Return Status"><Select value={returnStatus.status} onChange={(e) => setReturnStatus({ ...returnStatus, status: e.target.value })}>{RETURN_STATUSES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}</Select></Field>
          <Field label="Admin Note"><Textarea value={returnStatus.adminNote} onChange={(e) => setReturnStatus({ ...returnStatus, adminNote: e.target.value })} /></Field>
          <p className="rounded-lg bg-ink/[0.03] px-3 py-2 text-[11px] text-stone">Refunding or completing a return refunds the order and restocks received items.</p>
        </div>
      </Modal>
    </div>
  );
}
