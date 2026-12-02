import React, { useCallback, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { Search, Trash2, Users } from "lucide-react";
import useAxios from "../../../../hooks/useAxios";
import PageHeader from "../../../../components/common/PageHeader";
import Card from "../../../../components/common/Card";
import Badge from "../../../../components/common/Badge";
import Button from "../../../../components/common/Button";
import LoadingState from "../../../../components/common/LoadingState";
import EmptyState from "../../../../components/common/EmptyState";
import ErrorState from "../../../../components/common/ErrorState";
import ConfirmationDialog from "../../../../components/common/ConfirmationDialog";
import { THEME_PALETTE } from "../../../../utils/utils";

const toast = (msg, icon = "success") =>
  Swal.fire({
    toast: true,
    position: "top-end",
    icon,
    title: msg,
    background: THEME_PALETTE.paper,
    color: THEME_PALETTE.ink,
    showConfirmButton: false,
    timer: 2400,
  });

const ViewAllUsers = () => {
  const axios = useAxios();
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [targetDelete, setTargetDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const usersPerPage = 10;

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [usersRes, requestsRes] = await Promise.all([
        axios.get("/users"),
        axios.get("/admin/upgrade-requests"),
      ]);
      setUsers(Array.isArray(usersRes.data) ? usersRes.data : []);
      setRequests(Array.isArray(requestsRes.data) ? requestsRes.data : []);
    } catch (err) {
      console.error(err);
      setError("Failed to load users and upgrade requests.");
    } finally {
      setLoading(false);
    }
  }, [axios]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await axios.patch(`/users/${userId}/role`, { role: newRole });
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, role: newRole } : u))
      );
      toast("Role updated!");
    } catch (err) {
      console.error(err);
      toast("Failed to update role", "error");
    }
  };

  const confirmDeleteUser = async () => {
    if (!targetDelete) return;
    setDeleting(true);
    try {
      await axios.delete(`/users/${targetDelete._id}`);
      setUsers((prev) => prev.filter((u) => u._id !== targetDelete._id));
      setTargetDelete(null);
      toast("User deleted successfully");
    } catch (err) {
      console.error(err);
      toast("Failed to delete user", "error");
    } finally {
      setDeleting(false);
    }
  };

  const approveRequest = async (requestId, userId) => {
    try {
      await axios.post(`/admin/upgrade-requests/${requestId}/approve`);
      await handleRoleChange(userId, "tutor");
      setRequests((prev) =>
        prev.map((r) => (r._id === requestId ? { ...r, status: "approved" } : r))
      );
      toast("Request approved & role updated!");
    } catch (err) {
      console.error(err);
      toast("Failed to approve request", "error");
    }
  };

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      const normalizedRole = (u.role || "student").toLowerCase();
      const matchesRole = roleFilter === "all" || normalizedRole === roleFilter;
      const matchesQuery =
        !q ||
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });
  }, [users, searchQuery, roleFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / usersPerPage));
  const indexOfFirst = (currentPage - 1) * usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirst, indexOfFirst + usersPerPage);
  const getUserRequest = (uid) => requests.find((r) => r.userId === uid);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="User Directory"
        title="All Users"
        description="Search accounts, adjust assigned roles, review inline upgrade requests, or remove accounts."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-subtle"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search users"
            placeholder="Search by name or email..."
            className="min-h-11 w-full rounded-lg border border-ink/20 bg-white pl-10 pr-4 text-sm text-ink placeholder:text-ink-subtle focus:border-terracotta"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by role">
          {[
            { id: "all", label: "All" },
            { id: "student", label: "Student" },
            { id: "tutor", label: "Tutor" },
            { id: "admin", label: "Admin" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setRoleFilter(item.id)}
              aria-pressed={roleFilter === item.id}
              className={`min-h-10 rounded-full border px-4 text-xs font-medium transition-colors cursor-pointer ${
                roleFilter === item.id
                  ? "border-ink bg-ink text-paper"
                  : "border-ink/15 bg-white text-ink-muted hover:text-ink"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingState count={3} label="Loading users..." />
      ) : error ? (
        <ErrorState title="Could not load users" description={error} onRetry={fetchData} />
      ) : filteredUsers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching users found"
          description="Adjust your search term or role filter."
        />
      ) : (
        <>
          <Card className="overflow-hidden">
            <div
              tabIndex={0}
              role="region"
              aria-label="Registered users table"
              className="overflow-x-auto"
            >
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-ink/10 bg-paper">
                  <tr>
                    <th scope="col" className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                      #
                    </th>
                    <th scope="col" className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                      Name
                    </th>
                    <th scope="col" className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                      Email
                    </th>
                    <th scope="col" className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                      Role
                    </th>
                    <th scope="col" className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                      Upgrade Request
                    </th>
                    <th scope="col" className="px-4 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {currentUsers.map((user, idx) => {
                    const userRequest = getUserRequest(user._id);
                    return (
                      <tr key={user._id} className="hover:bg-paper/60 transition-colors">
                        <td className="px-4 py-3.5 text-xs text-ink-subtle">
                          {indexOfFirst + idx + 1}
                        </td>
                        <td className="px-4 py-3.5 font-medium text-ink">
                          {user.name || "N/A"}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-ink-muted">
                          {user.email || "N/A"}
                        </td>
                        <td className="px-4 py-3.5">
                          <select
                            value={user.role || "student"}
                            onChange={(e) => handleRoleChange(user._id, e.target.value)}
                            aria-label={`Role for ${user.name || user.email}`}
                            className="min-h-9 rounded-full border border-ink/20 bg-white px-3 py-1 text-xs font-medium text-ink cursor-pointer focus:border-terracotta"
                          >
                            <option value="student">Student</option>
                            <option value="tutor">Tutor</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                        <td className="px-4 py-3.5">
                          {userRequest ? (
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge
                                tone={
                                  userRequest.status === "approved"
                                    ? "sage"
                                    : userRequest.status === "rejected"
                                      ? "danger"
                                      : "sand"
                                }
                              >
                                <span className="capitalize">{userRequest.status}</span>
                              </Badge>
                              {userRequest.status === "pending" && (
                                <Button
                                  type="button"
                                  variant="primary"
                                  size="sm"
                                  onClick={() => approveRequest(userRequest._id, user._id)}
                                  className="min-h-7 px-3 py-1 text-xs"
                                >
                                  Approve
                                </Button>
                              )}
                            </div>
                          ) : (
                            <span className="text-ink-subtle">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setTargetDelete(user)}
                            className="min-h-8 border-red-200 px-3 py-1 text-xs text-red-700 hover:border-red-400 hover:bg-red-50"
                          >
                            <Trash2 size={13} aria-hidden="true" />
                            Delete
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {totalPages > 1 && (
            <nav aria-label="Users pagination" className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i + 1}
                  type="button"
                  onClick={() => setCurrentPage(i + 1)}
                  aria-current={currentPage === i + 1 ? "page" : undefined}
                  className={`h-9 min-w-9 rounded-full border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                    currentPage === i + 1
                      ? "border-ink bg-ink text-paper"
                      : "border-ink/15 bg-white text-ink-muted hover:text-ink"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </nav>
          )}
        </>
      )}

      <ConfirmationDialog
        open={Boolean(targetDelete)}
        onClose={() => setTargetDelete(null)}
        onConfirm={confirmDeleteUser}
        loading={deleting}
        destructive
        title="Delete user account?"
        description={`"${targetDelete?.name || targetDelete?.email || "This user"}" will be permanently removed from the platform.`}
        confirmLabel="Yes, delete user"
        cancelLabel="Cancel"
      />
    </div>
  );
};

export default ViewAllUsers;
