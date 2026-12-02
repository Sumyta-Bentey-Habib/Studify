import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { useAuth } from "../../../../contexts/authcontext/AuthContext";
import useAxios from "../../../../hooks/useAxios";
import PageHeader from "../../../../components/common/PageHeader";
import Card from "../../../../components/common/Card";
import Textarea from "../../../../components/common/Textarea";
import Button from "../../../../components/common/Button";

const BeTutorRequest = () => {
  const { user } = useAuth();
  const axios = useAxios();

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const handleSendRequest = async (event) => {
    event.preventDefault();
    if (!user || !user.email) {
      setError("You must be logged in to send a request.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await axios.post("/upgrade-request", {
        userEmail: user.email,
        message: message.trim() || "I want to become a tutor.",
      });
      setSuccess(true);
      setMessage("");
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to send request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader
        eyebrow="Role Upgrade"
        title="Become a Mentor"
        description="Apply to host study sessions and share curated materials. Administrators review incoming requests."
      />

      {success ? (
        <Card className="border-sage-strong/40 bg-sage/35 p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <CheckCircle2 size={24} className="mt-0.5 shrink-0 text-sage-strong" aria-hidden="true" />
            <div>
              <h2 className="font-serif text-2xl text-ink">Upgrade Request Submitted</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Your request to become a tutor has been sent. Our admin team will review your application and update your account status accordingly.
              </p>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="p-6 sm:p-8">
          <form onSubmit={handleSendRequest} className="space-y-5">
            <Textarea
              label="Why would you like to mentor on Studify?"
              hint="Share the subjects you plan to teach or a brief note for the review team (optional)."
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write a message to the admin..."
            />

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-terracotta/30 bg-terracotta-soft px-4 py-3 text-sm font-medium text-terracotta-hover"
              >
                {error}
              </p>
            )}

            <Button type="submit" variant="primary" size="lg" disabled={loading}>
              <Send size={15} aria-hidden="true" />
              {loading ? "Sending Request..." : "Send Upgrade Request"}
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
};

export default BeTutorRequest;
