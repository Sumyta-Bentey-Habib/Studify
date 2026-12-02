import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { ArrowLeft, Calendar, Clock, CreditCard, Star, User } from "lucide-react";
import { loadStripe } from "@stripe/stripe-js";
import useAxios from "../../../hooks/useAxios";
import { useAuth } from "../../../contexts/authcontext/AuthContext";
import Card from "../../../components/common/Card";
import Badge from "../../../components/common/Badge";
import Button from "../../../components/common/Button";
import Modal from "../../../components/common/Modal";
import LoadingState from "../../../components/common/LoadingState";
import { THEME_PALETTE } from "../../../utils/utils";

const stripeKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY;
const stripePromise = stripeKey ? loadStripe(stripeKey) : null;

const SessionDetails = () => {
  const { id } = useParams();
  const axios = useAxios();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await axios.get(`/sessions/${id}`);
        setSession(res.data);
      } catch (err) {
        console.error(err);
        Swal.fire({
          icon: "error",
          title: "Oops...",
          text: "Failed to load session details.",
          background: THEME_PALETTE.paper,
          color: THEME_PALETTE.ink,
          confirmButtonColor: THEME_PALETTE.terracotta,
        });
        navigate(user ? "/dashboard/student/view-sessions" : "/");
      } finally {
        setLoading(false);
      }
    };

    fetchSession();
  }, [axios, id, navigate, user]);

  const handleBookFreeSession = async () => {
    if (!session || !user?.email) return;
    setProcessing(true);
    try {
      const res = await axios.post("/booked-sessions", {
        sessionId: session._id,
        title: session.title,
        tutorName: session.tutorName,
        studentName: user.displayName || user.email,
        studentEmail: user.email,
        bookedAt: new Date(),
        classStartTime: session.classStartTime,
        duration: session.duration,
        registrationFee: session.registrationFee,
      });
      if (res.data.insertedId) {
        Swal.fire({
          icon: "success",
          title: "Session Booked",
          text: `You are booked for ${session.title}.`,
          background: THEME_PALETTE.paper,
          color: THEME_PALETTE.ink,
          confirmButtonColor: THEME_PALETTE.terracotta,
        }).then(() => navigate("/dashboard/student/booked-session"));
      }
    } catch (error) {
      console.error("Free booking error:", error);
      Swal.fire({
        icon: "error",
        title: "Booking Failed",
        text: "Could not complete booking.",
        background: THEME_PALETTE.paper,
        color: THEME_PALETTE.ink,
        confirmButtonColor: THEME_PALETTE.terracotta,
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleStripeCheckout = async () => {
    try {
      if (!session || !user?.email) return;
      setProcessing(true);

      const bookingRes = await axios.post("/booked-sessions", {
        sessionId: session._id,
        studentEmail: user.email,
      });

      const bookedSessionId = bookingRes.data.insertedId;

      if (stripePromise) {
        await stripePromise;
      }

      const response = await axios.post("/create-checkout-session", {
        sessionId: session._id,
        title: session.title,
        amount: session.registrationFee * 100,
        bookedSessionId,
      });

      if (response.data.url) {
        window.location.href = response.data.url;
      }
    } catch (error) {
      console.error("Stripe Checkout Error:", error);
      Swal.fire({
        icon: "error",
        title: "Payment Error",
        text: "Something went wrong with Stripe checkout.",
        background: THEME_PALETTE.paper,
        color: THEME_PALETTE.ink,
        confirmButtonColor: THEME_PALETTE.terracotta,
      });
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <LoadingState variant="inline" label="Loading session details..." />;
  }

  if (!session) return null;

  const isFree = Number(session.registrationFee || 0) === 0;

  return (
    <div className="space-y-6 max-w-3xl">
      <Button type="button" variant="outline" size="sm" onClick={() => navigate(-1)}>
        <ArrowLeft size={14} aria-hidden="true" />
        Back to Sessions
      </Button>

      <Card className="p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge tone="sage">
              <span className="capitalize">{session.status || "Scheduled"}</span>
            </Badge>
            <Badge tone="sand">{isFree ? "Free" : `$${session.registrationFee}`}</Badge>
          </div>
          {session.averageRating !== undefined && (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-ink">
              <Star size={15} className="text-terracotta" aria-hidden="true" />
              {session.averageRating || "New"}
            </span>
          )}
        </div>

        <div>
          <h1 className="font-serif text-3xl text-ink sm:text-4xl">{session.title}</h1>
          <p className="mt-3 inline-flex items-center gap-2 text-sm text-ink-muted">
            <User size={15} className="text-terracotta" aria-hidden="true" />
            <span>
              Mentor: <strong className="font-semibold text-ink">{session.tutorName || "N/A"}</strong>
            </span>
          </p>
        </div>

        <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
          {session.description || "No session description provided."}
        </p>

        <dl className="grid grid-cols-1 gap-4 rounded-xl border border-ink/10 bg-paper p-5 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-subtle">
              Duration
            </dt>
            <dd className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-ink">
              <Clock size={14} className="text-terracotta" aria-hidden="true" />
              {session.duration || "N/A"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-subtle">
              Registration Fee
            </dt>
            <dd className="mt-1 text-sm font-medium text-ink">
              {isFree ? "Free" : `$${session.registrationFee}`}
            </dd>
          </div>
          {session.registrationStartDate && (
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                Registration Window
              </dt>
              <dd className="mt-1 inline-flex items-center gap-1.5 text-sm text-ink">
                <Calendar size={14} className="text-ink-subtle" aria-hidden="true" />
                {session.registrationStartDate} to {session.registrationEndDate || "N/A"}
              </dd>
            </div>
          )}
          {session.classStartTime && (
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                Class Schedule
              </dt>
              <dd className="mt-1 text-sm text-ink">
                {new Date(session.classStartTime).toLocaleString()}
              </dd>
            </div>
          )}
        </dl>

        <div className="pt-2">
          {session.registrationFee > 0 ? (
            <Button
              type="button"
              variant="primary"
              size="lg"
              onClick={() => setIsPaymentOpen(true)}
            >
              <CreditCard size={16} aria-hidden="true" />
              Pay ${session.registrationFee} &amp; Confirm
            </Button>
          ) : (
            <Button
              type="button"
              variant="primary"
              size="lg"
              disabled={processing}
              onClick={handleBookFreeSession}
            >
              {processing ? "Booking..." : "Book Free Session"}
            </Button>
          )}
        </div>
      </Card>

      <Modal
        open={isPaymentOpen}
        onClose={processing ? undefined : () => setIsPaymentOpen(false)}
        title="Confirm Payment"
        description={`You are completing registration for "${session.title}".`}
      >
        <div className="space-y-5">
          <div className="rounded-lg border border-ink/10 bg-paper p-4 flex items-center justify-between">
            <span className="text-sm text-ink-muted">Total Amount</span>
            <span className="font-serif text-2xl text-ink">${session.registrationFee}</span>
          </div>

          <div className="flex flex-wrap justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={processing}
              onClick={() => setIsPaymentOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={processing}
              onClick={handleStripeCheckout}
            >
              {processing ? "Redirecting..." : `Pay $${session.registrationFee} with Stripe`}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default SessionDetails;
