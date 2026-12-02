import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { PlusCircle } from "lucide-react";
import useAxios from "../../../../hooks/useAxios";
import { useAuth } from "../../../../contexts/authcontext/AuthContext";
import PageHeader from "../../../../components/common/PageHeader";
import Card from "../../../../components/common/Card";
import Input from "../../../../components/common/Input";
import Textarea from "../../../../components/common/Textarea";
import Button from "../../../../components/common/Button";
import { THEME_PALETTE } from "../../../../utils/utils";

const INITIAL_FORM = {
  title: "",
  tutorName: "",
  averageRating: "",
  description: "",
  registrationStartDate: "",
  registrationEndDate: "",
  classStartTime: "",
  classEndDate: "",
  duration: "",
  registrationFee: "",
};

const CreateSession = () => {
  const axios = useAxios();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!user?.email) {
      Swal.fire({
        title: "Error",
        text: "You must be logged in.",
        icon: "error",
        background: THEME_PALETTE.paper,
        color: THEME_PALETTE.ink,
        confirmButtonColor: THEME_PALETTE.terracotta,
      });
      return;
    }

    const payload = {
      ...form,
      averageRating: parseFloat(form.averageRating || 0),
      registrationFee:
        form.registrationFee.trim().toLowerCase() === "free"
          ? 0
          : parseFloat(form.registrationFee) || 0,
      reviews: [],
      status: "open",
      createdAt: new Date(),
      creatorEmail: user.email,
    };

    setSubmitting(true);
    try {
      await axios.post("/sessions", payload);
      await queryClient.invalidateQueries({ queryKey: ["sessions"] });
      Swal.fire({
        title: "Session Created",
        text: "Your study session has been published.",
        icon: "success",
        background: THEME_PALETTE.paper,
        color: THEME_PALETTE.ink,
        confirmButtonColor: THEME_PALETTE.terracotta,
      });
      setForm(INITIAL_FORM);
    } catch (err) {
      console.error(err);
      Swal.fire({
        title: "Error",
        text: "Failed to create session.",
        icon: "error",
        background: THEME_PALETTE.paper,
        color: THEME_PALETTE.ink,
        confirmButtonColor: THEME_PALETTE.terracotta,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader
        eyebrow="Mentor Actions"
        title="Create Study Session"
        description="Publish a new study session with schedule details, duration, and fee."
        actions={
          <Button to="/dashboard/mentor/view-sessions" variant="outline" size="sm">
            My Sessions
          </Button>
        }
      />

      <Card className="p-6 sm:p-8">
        <form onSubmit={handleCreate} className="space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Input
              label="Session Title"
              name="title"
              placeholder="e.g. Advanced Calculus"
              value={form.title}
              onChange={handleChange}
              required
            />
            <Input
              label="Tutor Name"
              name="tutorName"
              placeholder="Your name"
              value={form.tutorName}
              onChange={handleChange}
              required
            />
          </div>

          <Textarea
            label="Description"
            name="description"
            rows={4}
            placeholder="What topics will students cover?"
            value={form.description}
            onChange={handleChange}
          />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Input
              label="Registration Start Date"
              name="registrationStartDate"
              type="date"
              value={form.registrationStartDate}
              onChange={handleChange}
              required
            />
            <Input
              label="Registration End Date"
              name="registrationEndDate"
              type="date"
              value={form.registrationEndDate}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Input
              label="Class Start"
              name="classStartTime"
              type="datetime-local"
              value={form.classStartTime}
              onChange={handleChange}
              required
            />
            <Input
              label="Class End"
              name="classEndDate"
              type="datetime-local"
              value={form.classEndDate}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <Input
              label="Duration"
              name="duration"
              placeholder="e.g. 2 hours"
              value={form.duration}
              onChange={handleChange}
            />
            <Input
              label="Registration Fee"
              name="registrationFee"
              placeholder="Amount or 'free'"
              value={form.registrationFee}
              onChange={handleChange}
            />
            <Input
              label="Average Rating (0–5)"
              name="averageRating"
              type="number"
              step="0.1"
              min="0"
              max="5"
              placeholder="0.0"
              value={form.averageRating}
              onChange={handleChange}
            />
          </div>

          <div className="pt-2">
            <Button type="submit" variant="primary" size="lg" disabled={submitting}>
              <PlusCircle size={16} aria-hidden="true" />
              {submitting ? "Creating Session..." : "Create Session"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default CreateSession;
