import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowUpCircle, Check, X } from "lucide-react";
import useAxios from "../../../../hooks/useAxios";
import PageHeader from "../../../../components/common/PageHeader";
import Card from "../../../../components/common/Card";
import Badge from "../../../../components/common/Badge";
import Button from "../../../../components/common/Button";
import LoadingState from "../../../../components/common/LoadingState";
import EmptyState from "../../../../components/common/EmptyState";
import ErrorState from "../../../../components/common/ErrorState";
import { resolveApplicantInfo } from "../../../../utils/utils";

const AdminUpgradeRequests = () => {
  const axios = useAxios();
  const [requests, setRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState("");
  const [processingId, setProcessingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    setActionError("");
    try {
      const [requestsRes, usersRes] = await Promise.allSettled([
        axios.get("/admin/upgrade-requests"),
        axios.get("/users"),
      ]);

      if (requestsRes.status === "rejected") {
        throw requestsRes.reason;
      }

      setRequests(Array.isArray(requestsRes.value.data) ? requestsRes.value.data : []);
      setUsers(
        usersRes.status === "fulfilled" && Array.isArray(usersRes.value.data)
          ? usersRes.value.data
          : []
      );
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Error fetching requests");
    } finally {
      setLoading(false);
    }
  }, [axios]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const approveRequest = async (id) => {
    setProcessingId(id);
    setActionError("");
    try {
      const res = await axios.post(`/admin/upgrade-requests/${id}/approve`);
      if (res.status === 200) {
        setRequests((prev) => prev.filter((r) => r._id !== id));
      }
    } catch (err) {
      setActionError(err.response?.data?.message || err.message || "Failed to approve request.");
    } finally {
      setProcessingId(null);
    }
  };

  const rejectRequest = async (id) => {
    setProcessingId(id);
    setActionError("");
    try {
      const res = await axios.post(`/admin/upgrade-requests/${id}/reject`);
      if (res.status === 200) {
        setRequests((prev) => prev.filter((r) => r._id !== id));
      }
    } catch (err) {
      setActionError(err.response?.data?.message || err.message || "Failed to reject request.");
    } finally {
      setProcessingId(null);
    }
  };

  const filteredRequests = useMemo(() => {
    if (statusFilter === "all") return requests;
    return requests.filter((r) => (r.status || "").toLowerCase() === statusFilter);
  }, [requests, statusFilter]);

  const getBadgeTone = (status) => {
    if (status === "approved") return "sage";
    if (status === "rejected") return "danger";
    return "sand";
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Role Moderation"
        title="Mentor Upgrade Requests"
        description="Review student applications requesting mentor privileges."
      />

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by request status">
        {[
          { id: "all", label: "All" },
          { id: "pending", label: "Pending" },
          { id: "approved", label: "Approved" },
          { id: "rejected", label: "Rejected" },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setStatusFilter(item.id)}
            aria-pressed={statusFilter === item.id}
            className={`min-h-10 rounded-full border px-4 text-xs font-medium transition-colors cursor-pointer ${
              statusFilter === item.id
                ? "border-ink bg-ink text-paper"
                : "border-ink/15 bg-white text-ink-muted hover:text-ink"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {actionError && (
        <div
          role="alert"
          className="rounded-lg border border-terracotta/30 bg-terracotta-soft px-4 py-3 text-sm font-medium text-terracotta-hover"
        >
          {actionError}
        </div>
      )}

      {loading ? (
        <LoadingState count={3} label="Loading upgrade requests..." />
      ) : error ? (
        <ErrorState title="Could not load requests" description={error} onRetry={fetchRequests} />
      ) : filteredRequests.length === 0 ? (
        <EmptyState
          icon={ArrowUpCircle}
          title="No upgrade requests found"
          description={
            requests.length === 0
              ? "There are currently no mentor upgrade applications."
              : "No requests match the selected status filter."
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredRequests.map((request) => {
            const { _id, message, status, createdAt } = request;
            const applicant = resolveApplicantInfo(request, users);
            return (
              <Card key={_id} className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink/10 pb-4">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                      Applicant
                    </p>
                    <p className="mt-1 text-base font-semibold text-ink">
                      {applicant.name}
                    </p>
                    {applicant.email && (
                      <p className="mt-0.5 break-all text-xs text-ink-muted">
                        {applicant.email}
                      </p>
                    )}
                  </div>
                  <Badge tone={getBadgeTone(status)}>
                    <span className="capitalize">{status}</span>
                  </Badge>
                </div>

                <div className="mt-4 space-y-2">
                  <p className="text-sm leading-relaxed text-ink">
                    <span className="font-semibold">Message: </span>
                    {message || "(No message provided)"}
                  </p>
                  {createdAt && (
                    <p className="text-xs text-ink-subtle">
                      Requested: {new Date(createdAt).toLocaleString()}
                    </p>
                  )}
                </div>

                {status === "pending" && (
                  <div className="mt-5 flex flex-wrap gap-3 pt-2">
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={processingId === _id}
                      onClick={() => approveRequest(_id)}
                    >
                      <Check size={14} aria-hidden="true" />
                      {processingId === _id ? "Processing..." : "Approve"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={processingId === _id}
                      onClick={() => rejectRequest(_id)}
                      className="border-red-200 text-red-700 hover:border-red-400 hover:bg-red-50"
                    >
                      <X size={14} aria-hidden="true" />
                      {processingId === _id ? "Processing..." : "Reject"}
                    </Button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminUpgradeRequests;
