"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Link from "next/link";
import {
  getAllAdminResources,
  createAdminResource,
  updateAdminResource,
  deleteAdminResource,
  getAdminSubjects,
  getAdminUniversities,
} from "@/lib/adminApi";
import { isSafeHttpUrl } from "@/lib/api";
import {
  RESOURCE_TYPES,
  validateResourceForm,
} from "@/lib/adminValidation";
import DataTable from "@/components/admin/ui/DataTable";
import Badge from "@/components/admin/ui/Badge";
import Switch from "@/components/admin/ui/Switch";
import Drawer from "@/components/admin/ui/Drawer";
import Dropdown from "@/components/admin/ui/Dropdown";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import Modal from "@/components/admin/ui/Modal";
import FormField from "@/components/admin/ui/FormField";
import Input from "@/components/admin/ui/Input";
import Select from "@/components/admin/ui/Select";
import { useToast } from "@/components/admin/Toast";
import {
  Plus,
  MoreVertical,
  Edit,
  Trash2,
  ExternalLink,
  Search,
  CheckCircle2,
  Clock,
  Loader2,
  BookOpen,
  FileText,
  Compass,
  HelpCircle,
  AlertTriangle,
  Check,
  X,
  Download,
  Filter,
  RotateCcw,
  Info,
  Grid,
  GraduationCap,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Layers,
} from "lucide-react";

const EMPTY_RESOURCE_FORM = {
  subjectId: "",
  type: "past_paper",
  title: "",
  url: "",
  year: "",
  sharedBy: "",
  isApproved: false,
};

function getUrlDomain(rawUrl) {
  if (!rawUrl) return "";
  try {
    const parsed = new URL(rawUrl.startsWith("http") ? rawUrl : `https://${rawUrl}`);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return rawUrl.slice(0, 25);
  }
}

export default function ResourcesManagerClient() {
  const toast = useToast();

  // Active view tab: 'table' (All Resources) or 'coverage' (Coverage Matrix)
  const [activeTab, setActiveTab] = useState("table");

  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [approvedFilter, setApprovedFilter] = useState("");
  const [universityFilter, setUniversityFilter] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("");

  // Sorting state (default: pending items first)
  const [sortKey, setSortKey] = useState("default");
  const [sortOrder, setSortOrder] = useState("asc");

  // Pagination state (20, 50, or 100 per page; never capped)
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Data states
  const [resources, setResources] = useState([]);
  const [allResourcesForCoverage, setAllResourcesForCoverage] = useState([]);
  const [allSubjects, setAllSubjects] = useState([]);
  const [allUniversities, setAllUniversities] = useState([]);
  const [subjectsMap, setSubjectsMap] = useState({});
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  // Row selection state
  const [selectedIds, setSelectedIds] = useState([]);

  // Drawer Add/Edit state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingResource, setEditingResource] = useState(null);
  const [values, setValues] = useState(EMPTY_RESOURCE_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Searchable subject picker in Drawer
  const [subjectSearch, setSubjectSearch] = useState("");
  const [subjectPickerResults, setSubjectPickerResults] = useState([]);
  const [loadingSubjects, setLoadingSubjects] = useState(false);
  const [selectedSubjectName, setSelectedSubjectName] = useState("");

  // Coverage Matrix filter
  const [onlyGapsFilter, setOnlyGapsFilter] = useState(false);

  // Single delete dialog
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    resource: null,
    loading: false,
  });

  // Bulk action confirmation dialog
  const [bulkConfirmModal, setBulkConfirmModal] = useState({
    open: false,
    action: null, // 'approve' | 'unapprove' | 'delete'
    title: "",
    message: "",
    danger: false,
  });

  // Bulk action progress & report modal
  const [bulkProgressModal, setBulkProgressModal] = useState({
    open: false,
    action: "",
    running: false,
    current: 0,
    total: 0,
    failures: [],
  });

  // Load reference universities and subjects once on mount
  useEffect(() => {
    let active = true;

    async function loadMeta() {
      try {
        const [uniRes, subRes] = await Promise.all([
          getAdminUniversities({ limit: 100 }, { redirectOnAuthError: true }),
          getAdminSubjects({ limit: 100 }, { redirectOnAuthError: true }),
        ]);

        if (!active) return;

        if (Array.isArray(uniRes.data)) {
          setAllUniversities(uniRes.data);
        }

        if (Array.isArray(subRes.data)) {
          setAllSubjects(subRes.data);
          const map = {};
          for (const s of subRes.data) {
            map[s.id] = s;
          }
          setSubjectsMap(map);
        }
      } catch (err) {
        console.error("Failed to load reference metadata:", err);
      }
    }

    loadMeta();
    return () => {
      active = false;
    };
  }, []);

  // Fetch paginated resources for table view + coverage data
  const fetchResources = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);

      try {
        const res = await getAllAdminResources(
          {
            type: typeFilter || undefined,
            isApproved: approvedFilter || undefined,
            subjectId: subjectFilter ? Number(subjectFilter) : undefined,
            search: searchQuery || undefined,
            page,
            limit: pageSize,
          },
          { signal, redirectOnAuthError: true }
        );

        if (signal?.aborted) return;

        if (res.error) {
          setResources([]);
          setMeta(null);
          setError(res.error);
        } else {
          setResources(Array.isArray(res.data) ? res.data : []);
          setMeta(res.meta || null);
        }

        // Fetch all resources (limit 100) for the Coverage Matrix and Duplicate Checking
        const allRes = await getAllAdminResources(
          { limit: 100 },
          { signal, redirectOnAuthError: true }
        );

        if (!signal?.aborted && Array.isArray(allRes.data)) {
          let aggregated = [...allRes.data];
          if (allRes.meta?.totalPages && allRes.meta.totalPages > 1) {
            const extraPages = [];
            for (let p = 2; p <= allRes.meta.totalPages; p++) {
              extraPages.push(
                getAllAdminResources(
                  { limit: 100, page: p },
                  { signal, redirectOnAuthError: true }
                )
              );
            }
            const extraResults = await Promise.all(extraPages);
            for (const r of extraResults) {
              if (Array.isArray(r.data)) {
                aggregated = aggregated.concat(r.data);
              }
            }
          }
          setAllResourcesForCoverage(aggregated);
        }
      } catch (err) {
        if (!signal?.aborted) {
          setError(err?.message || "Failed to fetch resources.");
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [typeFilter, approvedFilter, subjectFilter, searchQuery, page, pageSize]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchResources(controller.signal);
    return () => controller.abort();
  }, [fetchResources, reloadTick]);

  // Debounced subject search for drawer picker
  useEffect(() => {
    if (!drawerOpen) return;
    const trimmed = subjectSearch.trim().toLowerCase();

    if (!trimmed) {
      setSubjectPickerResults(allSubjects.slice(0, 10));
      return;
    }

    setLoadingSubjects(true);
    const timer = setTimeout(() => {
      const filtered = allSubjects.filter((s) => {
        const name = (s.name || "").toLowerCase();
        const code = (s.code || "").toLowerCase();
        const uni = (s.university?.name || s.university?.shortName || "").toLowerCase();
        return name.includes(trimmed) || code.includes(trimmed) || uni.includes(trimmed);
      });
      setSubjectPickerResults(filtered.slice(0, 10));
      setLoadingSubjects(false);
    }, 180);

    return () => clearTimeout(timer);
  }, [subjectSearch, drawerOpen, allSubjects]);

  // Handle single resource inline approval switch toggle
  const handleApproveSwitch = async (resource, targetState) => {
    const res = await updateAdminResource(resource.id, { isApproved: targetState });
    if (res.error) {
      toast.error(res.error);
      throw new Error(res.error);
    }

    setResources((prev) =>
      prev.map((r) => (r.id === resource.id ? { ...r, isApproved: targetState } : r))
    );
    setAllResourcesForCoverage((prev) =>
      prev.map((r) => (r.id === resource.id ? { ...r, isApproved: targetState } : r))
    );

    toast.success(
      targetState
        ? `Approved "${resource.title}".`
        : `Moved "${resource.title}" to pending.`
    );
  };

  // Open Drawer in Create mode
  const openCreateDrawer = () => {
    setEditingResource(null);
    setValues({ ...EMPTY_RESOURCE_FORM });
    setSelectedSubjectName("");
    setSubjectSearch("");
    setFieldErrors({});
    setFormError("");
    setDrawerOpen(true);
  };

  // Open Drawer in Create mode with prefilled subject and type (e.g. from Coverage Matrix red cell click)
  const openCreateDrawerWithPrefill = (subject, prefillType) => {
    setEditingResource(null);
    setValues({
      ...EMPTY_RESOURCE_FORM,
      subjectId: String(subject.id),
      type: prefillType || "past_paper",
    });
    setSelectedSubjectName(subject.name);
    setSubjectSearch("");
    setFieldErrors({});
    setFormError("");
    setDrawerOpen(true);
  };

  // Open Drawer in Edit mode
  const openEditDrawer = (resource) => {
    setEditingResource(resource);
    const sub = subjectsMap[resource.subjectId] || resource.subject;
    setValues({
      subjectId: resource.subjectId ? String(resource.subjectId) : "",
      type: resource.type || "past_paper",
      title: resource.title || "",
      url: resource.url || "",
      year:
        resource.year !== null && resource.year !== undefined
          ? String(resource.year)
          : "",
      sharedBy: resource.sharedBy || "",
      isApproved: Boolean(resource.isApproved),
    });
    setSelectedSubjectName(sub?.name || resource.subject?.name || "Subject");
    setSubjectSearch("");
    setFieldErrors({});
    setFormError("");
    setDrawerOpen(true);
  };

  // Duplicate URL Detection for the Drawer
  const duplicateWarning = useMemo(() => {
    if (!values.url || !values.subjectId) return null;
    const cleanUrl = values.url.trim().toLowerCase().replace(/\/+$/, "");
    if (!cleanUrl) return null;

    const matched = allResourcesForCoverage.find((r) => {
      if (editingResource && r.id === editingResource.id) return false;
      if (String(r.subjectId) !== String(values.subjectId)) return false;
      const rUrl = (r.url || "").trim().toLowerCase().replace(/\/+$/, "");
      return rUrl === cleanUrl;
    });

    if (matched) {
      return `A resource with this URL already exists for this subject: "${matched.title}".`;
    }
    return null;
  }, [values.url, values.subjectId, editingResource, allResourcesForCoverage]);

  // Handle Drawer Form Submit (Create or Update)
  const handleDrawerSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (!editingResource && !values.subjectId) {
      setFieldErrors((prev) => ({ ...prev, subjectId: "Please choose an academic subject." }));
      return;
    }

    const { errors, payload } = validateResourceForm(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setFormError("Please fix highlighted errors.");
      return;
    }

    setSubmitting(true);
    setFormError("");

    try {
      if (editingResource) {
        const res = await updateAdminResource(editingResource.id, payload);
        setSubmitting(false);

        if (res.error) {
          if (res.fields) setFieldErrors(res.fields);
          setFormError(res.error);
          toast.error(res.error);
          return;
        }

        toast.success(`Updated "${payload.title}".`);
        setDrawerOpen(false);
        setReloadTick((t) => t + 1);
      } else {
        const res = await createAdminResource(values.subjectId, payload);
        setSubmitting(false);

        if (res.error) {
          if (res.fields) setFieldErrors(res.fields);
          setFormError(res.error);
          toast.error(res.error);
          return;
        }

        toast.success(`Created "${payload.title}".`);
        setDrawerOpen(false);
        setReloadTick((t) => t + 1);
      }
    } catch {
      setSubmitting(false);
      setFormError("An unexpected error occurred while saving.");
      toast.error("Failed to save resource.");
    }
  };

  // Single delete confirmation
  const handleConfirmSingleDelete = async () => {
    const target = deleteDialog.resource;
    if (!target) return;
    setDeleteDialog((prev) => ({ ...prev, loading: true }));
    const res = await deleteAdminResource(target.id);
    if (res.error) {
      toast.error(res.error);
      setDeleteDialog((prev) => ({ ...prev, loading: false }));
      return;
    }

    toast.success(`Deleted "${target.title}".`);
    setDeleteDialog({ open: false, resource: null, loading: false });
    setSelectedIds((prev) => prev.filter((id) => id !== target.id));
    setReloadTick((t) => t + 1);
  };

  // Bulk Actions
  const openBulkConfirm = (action) => {
    if (selectedIds.length === 0) return;
    const count = selectedIds.length;
    if (action === "approve") {
      setBulkConfirmModal({
        open: true,
        action: "approve",
        title: `Approve ${count} resource${count > 1 ? "s" : ""}?`,
        message: "These resources will become visible on the public website and notes reader.",
        danger: false,
      });
    } else if (action === "unapprove") {
      setBulkConfirmModal({
        open: true,
        action: "unapprove",
        title: `Unapprove ${count} resource${count > 1 ? "s" : ""}?`,
        message: "These resources will be moved back to pending review and hidden from public visitors.",
        danger: false,
      });
    } else if (action === "delete") {
      setBulkConfirmModal({
        open: true,
        action: "delete",
        title: `Permanently delete ${count} resource${count > 1 ? "s" : ""}?`,
        message: "Are you sure? This action cannot be undone.",
        danger: true,
      });
    }
  };

  const handleExecuteBulkAction = async () => {
    const action = bulkConfirmModal.action;
    const idsToProcess = [...selectedIds];
    setBulkConfirmModal({ open: false, action: null, title: "", message: "", danger: false });

    setBulkProgressModal({
      open: true,
      action: action === "approve" ? "Approval" : action === "unapprove" ? "Unapproval" : "Deletion",
      running: true,
      current: 0,
      total: idsToProcess.length,
      failures: [],
    });

    const failures = [];
    const succeededIds = [];

    for (let i = 0; i < idsToProcess.length; i++) {
      const id = idsToProcess[i];
      const resItem =
        resources.find((r) => r.id === id) ||
        allResourcesForCoverage.find((r) => r.id === id);

      try {
        let res;
        if (action === "approve") {
          res = await updateAdminResource(id, { isApproved: true });
        } else if (action === "unapprove") {
          res = await updateAdminResource(id, { isApproved: false });
        } else if (action === "delete") {
          res = await deleteAdminResource(id);
        }

        if (res?.error) {
          failures.push({
            id,
            title: resItem?.title || `Resource #${id}`,
            error: res.error,
          });
        } else {
          succeededIds.push(id);
        }
      } catch (err) {
        failures.push({
          id,
          title: resItem?.title || `Resource #${id}`,
          error: err?.message || "Request failed",
        });
      }

      setBulkProgressModal((prev) => ({
        ...prev,
        current: i + 1,
      }));
    }

    setBulkProgressModal((prev) => ({
      ...prev,
      running: false,
      failures,
    }));

    if (failures.length === 0) {
      toast.success(
        `Successfully ${action === "delete" ? "deleted" : action === "approve" ? "approved" : "unapproved"} ${idsToProcess.length} resources.`
      );
      setSelectedIds([]);
      setReloadTick((t) => t + 1);
    } else {
      // Remove succeeded items from selection, keep failed ones
      setSelectedIds((prev) => prev.filter((id) => !succeededIds.includes(id)));
      setReloadTick((t) => t + 1);
    }
  };

  // Browser-based Client-Side CSV Export
  const handleExportCsv = () => {
    const listToExport = filteredAndSortedResources;
    if (listToExport.length === 0) {
      toast.error("No resources match current filters to export.");
      return;
    }

    const headers = [
      "ID",
      "Title",
      "Type",
      "Subject",
      "University",
      "Semester",
      "Year",
      "Shared By",
      "URL",
      "Domain",
      "Status",
      "Created Date",
    ];

    const escapeCell = (val) => {
      const s = String(val ?? "");
      if (s.includes('"') || s.includes(",") || s.includes("\n") || s.includes("\r")) {
        return `"${s.replace(/"/g, '""')}"`;
      }
      return s;
    };

    const rows = listToExport.map((r) => {
      const sub = subjectsMap[r.subjectId] || r.subject || {};
      const uni = sub.university?.name || sub.university?.shortName || "";
      const sem = sub.semester ? `Semester ${sub.semester}` : "";
      const domain = getUrlDomain(r.url);
      const status = r.isApproved ? "Approved" : "Pending";
      const date = r.createdAt ? new Date(r.createdAt).toISOString().slice(0, 10) : "";

      return [
        r.id,
        r.title,
        r.type,
        sub.name || "",
        uni,
        sem,
        r.year ?? "",
        r.sharedBy || "",
        r.url || "",
        domain,
        status,
        date,
      ];
    });

    const csvContent = [
      headers.map(escapeCell).join(","),
      ...rows.map((row) => row.map(escapeCell).join(",")),
    ].join("\r\n");

    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bbaeasynotes-resources-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success(`Exported ${listToExport.length} resources to CSV.`);
  };

  // Filtered & Sorted Resources for Table
  const filteredAndSortedResources = useMemo(() => {
    let list = [...resources];

    // Filter by university (client-side matching against resolved subject)
    if (universityFilter) {
      list = list.filter((r) => {
        const sub = subjectsMap[r.subjectId] || r.subject;
        const uId = sub?.universityId || sub?.university?.id;
        const uSlug = sub?.university?.slug;
        return String(uId) === String(universityFilter) || uSlug === universityFilter;
      });
    }

    // Filter by semester
    if (semesterFilter) {
      list = list.filter((r) => {
        const sub = subjectsMap[r.subjectId] || r.subject;
        return String(sub?.semester) === String(semesterFilter);
      });
    }

    // Filter by year
    if (yearFilter) {
      list = list.filter((r) => String(r.year) === String(yearFilter));
    }

    // Sorting
    if (sortKey === "default") {
      // Pending items first, then newest year desc, then newest created desc
      list.sort((a, b) => {
        if (Boolean(a.isApproved) !== Boolean(b.isApproved)) {
          return a.isApproved ? 1 : -1;
        }
        const yrA = typeof a.year === "number" ? a.year : -1;
        const yrB = typeof b.year === "number" ? b.year : -1;
        if (yrA !== yrB) return yrB - yrA;
        const dtA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dtB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        if (dtA !== dtB) return dtB - dtA;
        return (b.id ?? 0) - (a.id ?? 0);
      });
    } else {
      list.sort((a, b) => {
        let valA = a[sortKey];
        let valB = b[sortKey];

        if (sortKey === "subject") {
          const subA = subjectsMap[a.subjectId] || a.subject;
          const subB = subjectsMap[b.subjectId] || b.subject;
          valA = subA?.name || "";
          valB = subB?.name || "";
        } else if (sortKey === "university") {
          const subA = subjectsMap[a.subjectId] || a.subject;
          const subB = subjectsMap[b.subjectId] || b.subject;
          valA = subA?.university?.shortName || subA?.university?.name || "";
          valB = subB?.university?.shortName || subB?.university?.name || "";
        } else if (sortKey === "semester") {
          const subA = subjectsMap[a.subjectId] || a.subject;
          const subB = subjectsMap[b.subjectId] || b.subject;
          valA = subA?.semester || 0;
          valB = subB?.semester || 0;
        } else if (sortKey === "domain") {
          valA = getUrlDomain(a.url);
          valB = getUrlDomain(b.url);
        } else if (sortKey === "createdAt") {
          valA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          valB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        }

        if (valA === valB) return 0;
        if (valA === null || valA === undefined) return 1;
        if (valB === null || valB === undefined) return -1;

        let cmp = 0;
        if (typeof valA === "string") {
          cmp = valA.localeCompare(valB);
        } else {
          cmp = valA > valB ? 1 : -1;
        }
        return sortOrder === "asc" ? cmp : -cmp;
      });
    }

    return list;
  }, [
    resources,
    subjectsMap,
    universityFilter,
    semesterFilter,
    yearFilter,
    sortKey,
    sortOrder,
  ]);

  const handleToggleSort = (key) => {
    if (sortKey === key) {
      if (sortOrder === "asc") {
        setSortOrder("desc");
      } else {
        // Return to default
        setSortKey("default");
        setSortOrder("asc");
      }
    } else {
      setSortKey(key);
      setSortOrder("asc");
    }
  };

  // Distinct years available for filter
  const distinctYears = useMemo(() => {
    const set = new Set();
    for (const r of allResourcesForCoverage) {
      if (typeof r.year === "number") set.add(r.year);
    }
    return Array.from(set).sort((a, b) => b - a);
  }, [allResourcesForCoverage]);

  // Coverage Matrix calculations
  const publishedSubjects = useMemo(() => {
    return allSubjects.filter((s) => s.isPublished !== false);
  }, [allSubjects]);

  const coverageData = useMemo(() => {
    // Approved resources map by subjectId
    const approvedMap = {};
    for (const r of allResourcesForCoverage) {
      if (!r.isApproved) continue;
      if (!approvedMap[r.subjectId]) {
        approvedMap[r.subjectId] = { syllabus: 0, past_paper: 0, model_paper: 0 };
      }
      if (r.type === "syllabus") approvedMap[r.subjectId].syllabus++;
      if (r.type === "past_paper") approvedMap[r.subjectId].past_paper++;
      if (r.type === "model_paper") approvedMap[r.subjectId].model_paper++;
    }

    let totalGaps = 0;
    let missingSyllabi = 0;
    let missingPastPapers = 0;
    let missingModelPapers = 0;
    let subjectsWithGapsCount = 0;

    const subjectsWithCoverage = publishedSubjects.map((sub) => {
      const counts = approvedMap[sub.id] || { syllabus: 0, past_paper: 0, model_paper: 0 };
      const gaps =
        (counts.syllabus === 0 ? 1 : 0) +
        (counts.past_paper === 0 ? 1 : 0) +
        (counts.model_paper === 0 ? 1 : 0);

      if (gaps > 0) subjectsWithGapsCount++;
      totalGaps += gaps;
      if (counts.syllabus === 0) missingSyllabi++;
      if (counts.past_paper === 0) missingPastPapers++;
      if (counts.model_paper === 0) missingModelPapers++;

      return {
        ...sub,
        counts,
        gaps,
      };
    });

    // Group by Semester (1 - 8)
    const semesterGroups = {};
    for (let s = 1; s <= 8; s++) {
      semesterGroups[s] = [];
    }

    for (const item of subjectsWithCoverage) {
      if (onlyGapsFilter && item.gaps === 0) continue;
      const sem = item.semester || 1;
      if (!semesterGroups[sem]) semesterGroups[sem] = [];
      semesterGroups[sem].push(item);
    }

    return {
      semesterGroups,
      totalPublished: publishedSubjects.length,
      subjectsWithGapsCount,
      totalGaps,
      missingSyllabi,
      missingPastPapers,
      missingModelPapers,
    };
  }, [publishedSubjects, allResourcesForCoverage, onlyGapsFilter]);

  // Reset all filters
  const handleResetFilters = () => {
    setSearchQuery("");
    setTypeFilter("");
    setApprovedFilter("");
    setUniversityFilter("");
    setSemesterFilter("");
    setYearFilter("");
    setSubjectFilter("");
    setSortKey("default");
    setSortOrder("asc");
    setPage(1);
  };

  const hasActiveFilters =
    Boolean(searchQuery) ||
    Boolean(typeFilter) ||
    Boolean(approvedFilter) ||
    Boolean(universityFilter) ||
    Boolean(semesterFilter) ||
    Boolean(yearFilter) ||
    Boolean(subjectFilter);

  // Table Column Definitions
  const columns = [
    {
      key: "title",
      label: (
        <button
          type="button"
          onClick={() => handleToggleSort("title")}
          className="inline-flex items-center gap-1 hover:text-[var(--admin-text-main)] transition-colors cursor-pointer"
        >
          <span>Resource Title</span>
          {sortKey === "title" ? (
            sortOrder === "asc" ? (
              <ArrowUp className="w-3 h-3 text-[var(--admin-primary)]" />
            ) : (
              <ArrowDown className="w-3 h-3 text-[var(--admin-primary)]" />
            )
          ) : (
            <ArrowUpDown className="w-3 h-3 opacity-40" />
          )}
        </button>
      ),
      render: (row) => {
        const typeIcon =
          row.type === "syllabus" ? (
            <Compass className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          ) : row.type === "model_paper" ? (
            <HelpCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          ) : row.type === "student_note" ? (
            <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          ) : (
            <FileText className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          );

        const iconBg =
          row.type === "syllabus"
            ? "bg-purple-50 dark:bg-purple-950/50 border-purple-200/80 dark:border-purple-900"
            : row.type === "model_paper"
            ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200/80 dark:border-emerald-900"
            : row.type === "student_note"
            ? "bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200/80 dark:border-indigo-900"
            : "bg-amber-50 dark:bg-amber-950/50 border-amber-200/80 dark:border-amber-900";

        return (
          <div className="flex items-center gap-3 min-w-[220px]">
            <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 shadow-2xs ${iconBg}`}>
              {typeIcon}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-[var(--admin-text-main)] leading-snug truncate" title={row.title}>
                {row.title}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="font-mono text-[10px] text-[var(--admin-text-subtle)] truncate max-w-[140px]" title={row.url}>
                  {getUrlDomain(row.url)}
                </span>
              </div>
            </div>
          </div>
        );
      },
    },
    {
      key: "type",
      label: (
        <button
          type="button"
          onClick={() => handleToggleSort("type")}
          className="inline-flex items-center gap-1 hover:text-[var(--admin-text-main)] transition-colors cursor-pointer"
        >
          <span>Type</span>
          {sortKey === "type" ? (
            sortOrder === "asc" ? (
              <ArrowUp className="w-3 h-3 text-[var(--admin-primary)]" />
            ) : (
              <ArrowDown className="w-3 h-3 text-[var(--admin-primary)]" />
            )
          ) : (
            <ArrowUpDown className="w-3 h-3 opacity-40" />
          )}
        </button>
      ),
      render: (row) => {
        const found = RESOURCE_TYPES.find((t) => t.value === row.type);
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 whitespace-nowrap">
            {found?.label || row.type}
          </span>
        );
      },
    },
    {
      key: "subject",
      label: (
        <button
          type="button"
          onClick={() => handleToggleSort("subject")}
          className="inline-flex items-center gap-1 hover:text-[var(--admin-text-main)] transition-colors cursor-pointer"
        >
          <span>Subject</span>
          {sortKey === "subject" ? (
            sortOrder === "asc" ? (
              <ArrowUp className="w-3 h-3 text-[var(--admin-primary)]" />
            ) : (
              <ArrowDown className="w-3 h-3 text-[var(--admin-primary)]" />
            )
          ) : (
            <ArrowUpDown className="w-3 h-3 opacity-40" />
          )}
        </button>
      ),
      render: (row) => {
        const sub = subjectsMap[row.subjectId] || row.subject;
        return (
          <div className="min-w-[130px]">
            <Link
              href={`/admin/subjects/${sub?.id || row.subjectId}`}
              className="font-bold text-xs text-[var(--admin-text-main)] hover:underline block truncate max-w-[180px]"
              title={sub?.name || "Subject"}
            >
              {sub?.name || "Subject"}
            </Link>
          </div>
        );
      },
    },
    {
      key: "university",
      label: (
        <button
          type="button"
          onClick={() => handleToggleSort("university")}
          className="inline-flex items-center gap-1 hover:text-[var(--admin-text-main)] transition-colors cursor-pointer"
        >
          <span>University</span>
          {sortKey === "university" ? (
            sortOrder === "asc" ? (
              <ArrowUp className="w-3 h-3 text-[var(--admin-primary)]" />
            ) : (
              <ArrowDown className="w-3 h-3 text-[var(--admin-primary)]" />
            )
          ) : (
            <ArrowUpDown className="w-3 h-3 opacity-40" />
          )}
        </button>
      ),
      render: (row) => {
        const sub = subjectsMap[row.subjectId] || row.subject;
        const uni = sub?.university?.shortName || sub?.university?.name || "—";
        return (
          <span className="text-xs text-[var(--admin-text-main)] font-medium whitespace-nowrap">
            {uni}
          </span>
        );
      },
    },
    {
      key: "semester",
      label: (
        <button
          type="button"
          onClick={() => handleToggleSort("semester")}
          className="inline-flex items-center gap-1 hover:text-[var(--admin-text-main)] transition-colors cursor-pointer"
        >
          <span>Semester</span>
          {sortKey === "semester" ? (
            sortOrder === "asc" ? (
              <ArrowUp className="w-3 h-3 text-[var(--admin-primary)]" />
            ) : (
              <ArrowDown className="w-3 h-3 text-[var(--admin-primary)]" />
            )
          ) : (
            <ArrowUpDown className="w-3 h-3 opacity-40" />
          )}
        </button>
      ),
      render: (row) => {
        const sub = subjectsMap[row.subjectId] || row.subject;
        return (
          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-semibold bg-[var(--admin-bg-subtle)] text-[var(--admin-text-main)] whitespace-nowrap">
            {sub?.semester ? `Sem ${sub.semester}` : "—"}
          </span>
        );
      },
    },
    {
      key: "year",
      label: (
        <button
          type="button"
          onClick={() => handleToggleSort("year")}
          className="inline-flex items-center gap-1 hover:text-[var(--admin-text-main)] transition-colors cursor-pointer"
        >
          <span>Year</span>
          {sortKey === "year" ? (
            sortOrder === "asc" ? (
              <ArrowUp className="w-3 h-3 text-[var(--admin-primary)]" />
            ) : (
              <ArrowDown className="w-3 h-3 text-[var(--admin-primary)]" />
            )
          ) : (
            <ArrowUpDown className="w-3 h-3 opacity-40" />
          )}
        </button>
      ),
      render: (row) => (
        <span className="text-xs text-[var(--admin-text-main)] font-semibold whitespace-nowrap">
          {row.year ?? "—"}
        </span>
      ),
    },
    {
      key: "sharedBy",
      label: "Shared By",
      render: (row) => (
        <span className="text-xs text-[var(--admin-text-subtle)] truncate max-w-[120px] block" title={row.sharedBy || "—"}>
          {row.sharedBy || "—"}
        </span>
      ),
    },
    {
      key: "domain",
      label: "Link & Domain",
      render: (row) => {
        const safeUrl = isSafeHttpUrl(row.url);
        const domain = getUrlDomain(row.url);
        return (
          <div className="flex items-center gap-1.5 min-w-[130px]">
            <span className="font-mono text-[11px] text-[var(--admin-text-subtle)] truncate max-w-[90px]" title={row.url}>
              {domain || "Link"}
            </span>
            {safeUrl ? (
              <a
                href={row.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[var(--admin-bg-subtle)] hover:bg-[var(--admin-border-subtle)] text-[var(--admin-text-main)] border border-[var(--admin-border-subtle)] transition-colors shrink-0"
                title={`Open ${row.url}`}
              >
                <span>Open</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            ) : (
              <span className="text-[10px] text-rose-500 font-bold">Invalid</span>
            )}
          </div>
        );
      },
    },
    {
      key: "isApproved",
      label: (
        <button
          type="button"
          onClick={() => handleToggleSort("isApproved")}
          className="inline-flex items-center gap-1 hover:text-[var(--admin-text-main)] transition-colors cursor-pointer"
        >
          <span>Status</span>
          {sortKey === "isApproved" ? (
            sortOrder === "asc" ? (
              <ArrowUp className="w-3 h-3 text-[var(--admin-primary)]" />
            ) : (
              <ArrowDown className="w-3 h-3 text-[var(--admin-primary)]" />
            )
          ) : (
            <ArrowUpDown className="w-3 h-3 opacity-40" />
          )}
        </button>
      ),
      render: (row) => (
        <div className="flex items-center gap-2">
          <Switch
            checked={Boolean(row.isApproved)}
            onChange={(nextState) => handleApproveSwitch(row, nextState)}
            ariaLabel={`Approve ${row.title}`}
          />
          <Badge variant={row.isApproved ? "success" : "warning"} size="sm">
            {row.isApproved ? "Approved" : "Pending"}
          </Badge>
        </div>
      ),
    },
    {
      key: "createdAt",
      label: (
        <button
          type="button"
          onClick={() => handleToggleSort("createdAt")}
          className="inline-flex items-center gap-1 hover:text-[var(--admin-text-main)] transition-colors cursor-pointer"
        >
          <span>Created</span>
          {sortKey === "createdAt" ? (
            sortOrder === "asc" ? (
              <ArrowUp className="w-3 h-3 text-[var(--admin-primary)]" />
            ) : (
              <ArrowDown className="w-3 h-3 text-[var(--admin-primary)]" />
            )
          ) : (
            <ArrowUpDown className="w-3 h-3 opacity-40" />
          )}
        </button>
      ),
      render: (row) => {
        const dateStr = row.createdAt
          ? new Date(row.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : "—";
        return (
          <span className="text-[11px] text-[var(--admin-text-subtle)] whitespace-nowrap">
            {dateStr}
          </span>
        );
      },
    },
    {
      key: "actions",
      label: "",
      align: "right",
      render: (row) => {
        const sub = subjectsMap[row.subjectId] || row.subject;
        const items = [
          {
            label: "Edit Resource",
            onClick: () => openEditDrawer(row),
            icon: <Edit className="w-3.5 h-3.5" />,
          },
          {
            label: "Open Subject",
            href: `/admin/subjects/${sub?.id || row.subjectId}`,
            icon: <BookOpen className="w-3.5 h-3.5" />,
          },
          { divider: true },
          {
            label: "Delete Resource",
            danger: true,
            onClick: () => setDeleteDialog({ open: true, resource: row, loading: false }),
            icon: <Trash2 className="w-3.5 h-3.5" />,
          },
        ];

        return (
          <Dropdown
            trigger={
              <button
                type="button"
                className="p-1.5 rounded-[var(--admin-radius-input)] text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] cursor-pointer"
                aria-label="More actions"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            }
            items={items}
            align="right"
          />
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Delete Single Resource Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialog.open}
        title={`Delete "${deleteDialog.resource?.title}"?`}
        message="Are you sure you want to permanently delete this resource from the repository?"
        confirmText="Delete Resource"
        danger
        loading={deleteDialog.loading}
        onConfirm={handleConfirmSingleDelete}
        onCancel={() => setDeleteDialog({ open: false, resource: null, loading: false })}
      />

      {/* Bulk Action Confirmation Dialog */}
      <ConfirmDialog
        open={bulkConfirmModal.open}
        title={bulkConfirmModal.title}
        message={bulkConfirmModal.message}
        confirmText={
          bulkConfirmModal.action === "delete"
            ? "Delete Selected"
            : bulkConfirmModal.action === "approve"
            ? "Approve Selected"
            : "Unapprove Selected"
        }
        danger={bulkConfirmModal.danger}
        onConfirm={handleExecuteBulkAction}
        onCancel={() =>
          setBulkConfirmModal({ open: false, action: null, title: "", message: "", danger: false })
        }
      />

      {/* Bulk Action Progress & Failure Report Modal */}
      {bulkProgressModal.open && (
        <Modal
          isOpen={bulkProgressModal.open}
          onClose={() => {
            if (!bulkProgressModal.running) {
              setBulkProgressModal({
                open: false,
                action: "",
                running: false,
                current: 0,
                total: 0,
                failures: [],
              });
            }
          }}
          title={
            bulkProgressModal.running
              ? `Processing Bulk ${bulkProgressModal.action}...`
              : `Bulk ${bulkProgressModal.action} Report`
          }
          size="md"
        >
          <div className="space-y-4 py-2">
            {bulkProgressModal.running ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-[var(--admin-text-main)]">
                  <span>
                    Processing item {bulkProgressModal.current} of {bulkProgressModal.total}...
                  </span>
                  <span>
                    {Math.round(
                      (bulkProgressModal.current / Math.max(bulkProgressModal.total, 1)) * 100
                    )}
                    %
                  </span>
                </div>
                <div className="w-full bg-[var(--admin-bg-subtle)] rounded-full h-2.5 overflow-hidden border border-[var(--admin-border-subtle)]">
                  <div
                    className="bg-[var(--admin-primary)] h-2.5 transition-all duration-200"
                    style={{
                      width: `${Math.round(
                        (bulkProgressModal.current / Math.max(bulkProgressModal.total, 1)) * 100
                      )}%`,
                    }}
                  />
                </div>
                <p className="text-xs text-[var(--admin-text-subtle)] text-center">
                  Please keep this window open while batch updates are applied.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {bulkProgressModal.failures.length === 0 ? (
                  <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg text-xs text-emerald-800 dark:text-emerald-200 font-semibold flex items-center gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>
                      All {bulkProgressModal.total} selected resources were successfully processed!
                    </span>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-lg text-xs text-rose-800 dark:text-rose-200 font-semibold flex items-center gap-2.5">
                      <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                      <span>
                        Finished with {bulkProgressModal.failures.length} error(s). (
                        {bulkProgressModal.total - bulkProgressModal.failures.length} succeeded)
                      </span>
                    </div>

                    <div className="border border-[var(--admin-border-subtle)] rounded-lg overflow-hidden divide-y divide-[var(--admin-border-subtle)] max-h-48 overflow-y-auto">
                      {bulkProgressModal.failures.map((f, idx) => (
                        <div key={idx} className="p-2.5 text-xs flex items-center justify-between gap-3">
                          <span className="font-semibold text-[var(--admin-text-main)] truncate max-w-[200px]">
                            {f.title}
                          </span>
                          <span className="text-[11px] text-rose-600 dark:text-rose-400 font-mono shrink-0">
                            {f.error}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      setBulkProgressModal({
                        open: false,
                        action: "",
                        running: false,
                        current: 0,
                        total: 0,
                        failures: [],
                      })
                    }
                    className="px-4 py-2 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] text-white text-xs font-bold hover:opacity-90 shadow-xs cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Drawer for Add / Edit Resource */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editingResource ? "Edit Resource" : "Add Study Resource"}
        description="Attach official syllabi, past question papers, model questions, or student notes."
        size="md"
        footer={
          <div className="flex items-center justify-end gap-3 w-full">
            <button
              type="button"
              disabled={submitting}
              onClick={() => setDrawerOpen(false)}
              className="px-4 py-2 rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] text-xs font-semibold text-[var(--admin-text-main)] hover:bg-[var(--admin-bg-subtle)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleDrawerSubmit}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] text-white text-xs font-bold hover:opacity-90 shadow-xs disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>{editingResource ? "Save Changes" : "Create Resource"}</span>
              )}
            </button>
          </div>
        }
      >
        <form onSubmit={handleDrawerSubmit} className="space-y-4">
          {formError && (
            <div className="p-3 rounded-[var(--admin-radius-input)] bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-200 font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {duplicateWarning && (
            <div className="p-3 rounded-[var(--admin-radius-input)] bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Duplicate Warning</p>
                <p className="mt-0.5">{duplicateWarning}</p>
              </div>
            </div>
          )}

          {/* Searchable Subject Picker */}
          <div>
            <label className="block text-xs font-bold text-[var(--admin-text-main)] mb-1">
              Academic Subject <span className="text-rose-500">*</span>
            </label>
            {editingResource ? (
              <div className="p-2.5 rounded-[var(--admin-radius-input)] bg-[var(--admin-bg-subtle)] border border-[var(--admin-border-subtle)] text-xs font-bold text-[var(--admin-text-main)] flex items-center justify-between">
                <span>{selectedSubjectName}</span>
                <span className="text-[10px] text-[var(--admin-text-subtle)] font-normal">Subject locked on edit</span>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="relative">
                  <Input
                    value={subjectSearch}
                    onChange={(e) => setSubjectSearch(e.target.value)}
                    placeholder="Search subject by title, code, or university..."
                    className="pl-8"
                  />
                  <Search className="w-3.5 h-3.5 text-[var(--admin-text-subtle)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                {values.subjectId ? (
                  <div className="p-2.5 rounded-[var(--admin-radius-input)] bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs flex items-center justify-between">
                    <div className="flex items-center gap-2 truncate">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="font-bold text-emerald-900 dark:text-emerald-200 truncate">
                        Selected: {selectedSubjectName}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setValues((prev) => ({ ...prev, subjectId: "" }));
                        setSelectedSubjectName("");
                      }}
                      className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 hover:underline shrink-0 cursor-pointer ml-2"
                    >
                      Change
                    </button>
                  </div>
                ) : (
                  <div className="max-h-40 overflow-y-auto border border-[var(--admin-border-subtle)] rounded-[var(--admin-radius-input)] divide-y divide-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)]">
                    {loadingSubjects ? (
                      <div className="p-3 text-center text-xs text-[var(--admin-text-subtle)]">
                        Searching subjects...
                      </div>
                    ) : subjectPickerResults.length === 0 ? (
                      <div className="p-3 text-center text-xs text-[var(--admin-text-subtle)]">
                        {subjectSearch ? "No matching subjects found." : "Type above to search subjects."}
                      </div>
                    ) : (
                      subjectPickerResults.map((s) => (
                        <div
                          key={s.id}
                          onClick={() => {
                            setValues((prev) => ({ ...prev, subjectId: String(s.id) }));
                            setSelectedSubjectName(s.name);
                            if (fieldErrors.subjectId) {
                              setFieldErrors((prev) => ({ ...prev, subjectId: undefined }));
                            }
                          }}
                          className="p-2 hover:bg-[var(--admin-bg-subtle)] cursor-pointer text-xs flex items-center justify-between gap-2"
                        >
                          <span className="font-semibold text-[var(--admin-text-main)] truncate">
                            {s.name}
                          </span>
                          <span className="text-[10px] text-[var(--admin-text-subtle)] shrink-0">
                            Sem {s.semester} • {s.university?.shortName || s.university?.name || "Uni"}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}
                {fieldErrors.subjectId && (
                  <p className="text-[11px] text-rose-500 font-medium">{fieldErrors.subjectId}</p>
                )}
              </div>
            )}
          </div>

          <FormField label="Resource Type" htmlFor="res-drawer-type" required error={fieldErrors.type}>
            <Select
              id="res-drawer-type"
              value={values.type}
              onChange={(e) => setValues((prev) => ({ ...prev, type: e.target.value }))}
            >
              {RESOURCE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField
            label="Title"
            htmlFor="res-drawer-title"
            required
            error={fieldErrors.title}
            helpText="Between 3 and 200 characters."
          >
            <Input
              id="res-drawer-title"
              value={values.title}
              onChange={(e) => setValues((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="e.g. 2025 TU Board Question Paper"
              hasError={Boolean(fieldErrors.title)}
              required
            />
          </FormField>

          <FormField
            label="File URL"
            htmlFor="res-drawer-url"
            required
            error={fieldErrors.url}
            helpText="Must start with http:// or https:// (e.g. Google Drive, Dropbox, or PDF link)."
          >
            <Input
              id="res-drawer-url"
              type="url"
              value={values.url}
              onChange={(e) => setValues((prev) => ({ ...prev, url: e.target.value }))}
              placeholder="https://drive.google.com/..."
              hasError={Boolean(fieldErrors.url)}
              required
            />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField label="Year" htmlFor="res-drawer-year" error={fieldErrors.year} helpText="Between 1900 and 2200.">
              <Input
                id="res-drawer-year"
                type="number"
                min="1900"
                max="2200"
                value={values.year}
                onChange={(e) => setValues((prev) => ({ ...prev, year: e.target.value }))}
                placeholder="2025"
                hasError={Boolean(fieldErrors.year)}
              />
            </FormField>

            <FormField label="Shared By" htmlFor="res-drawer-sharedBy" error={fieldErrors.sharedBy} helpText="Student / Contributor name.">
              <Input
                id="res-drawer-sharedBy"
                value={values.sharedBy}
                onChange={(e) => setValues((prev) => ({ ...prev, sharedBy: e.target.value }))}
                placeholder="Student contributor"
                hasError={Boolean(fieldErrors.sharedBy)}
              />
            </FormField>
          </div>

          <div className="pt-2 border-t border-[var(--admin-border-subtle)]">
            <Switch
              checked={values.isApproved}
              onChange={(checked) => setValues((prev) => ({ ...prev, isApproved: checked }))}
              label="Approve immediately"
              description="Make visible on public notes reader immediately."
            />
          </div>
        </form>
      </Drawer>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--admin-text-main)] tracking-tight">
            Resources Repository
          </h1>
          <p className="text-xs sm:text-sm text-[var(--admin-text-subtle)] mt-1">
            Browse, moderate, approve, and analyze coverage of syllabi, past questions, and model papers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openCreateDrawer}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] text-white text-xs font-bold hover:opacity-90 shadow-xs transition-colors shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Resource</span>
          </button>
        </div>
      </div>

      {/* Prominent Question Paper Build Note (Requirement 4) */}
      <div className="flex items-start gap-3 p-3.5 rounded-[var(--admin-radius-card)] bg-amber-500/10 border border-amber-500/25 text-amber-900 dark:text-amber-200 text-xs shadow-2xs">
        <Info className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
        <div>
          <p className="font-semibold">
            Question-paper pages (the images) come from the website&apos;s build files and are not edited here.
          </p>
        </div>
      </div>

      {/* Navigation Tabs (All Resources vs Coverage Matrix) */}
      <div className="flex items-center gap-2 border-b border-[var(--admin-border-subtle)]">
        <button
          type="button"
          onClick={() => setActiveTab("table")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === "table"
              ? "border-[var(--admin-primary)] text-[var(--admin-primary)]"
              : "border-transparent text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)]"
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>All Resources</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-[var(--admin-bg-subtle)] text-[var(--admin-text-subtle)] font-bold">
            {meta?.total ?? resources.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("coverage")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === "coverage"
              ? "border-[var(--admin-primary)] text-[var(--admin-primary)]"
              : "border-transparent text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)]"
          }`}
        >
          <Grid className="w-4 h-4" />
          <span>Coverage Matrix</span>
          {coverageData.totalGaps > 0 ? (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-bold border border-rose-300 dark:border-rose-800">
              {coverageData.totalGaps} gaps
            </span>
          ) : (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold">
              Complete
            </span>
          )}
        </button>
      </div>

      {/* VIEW 1: All Resources Table */}
      {activeTab === "table" && (
        <div className="space-y-4">
          {/* Multi-Field Filter Bar */}
          <div className="p-4 rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] shadow-2xs space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* Search Box */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--admin-text-subtle)] pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search title..."
                  className="w-full pl-9 pr-8 py-2 rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] text-xs text-[var(--admin-text-main)] placeholder-[var(--admin-text-subtle)] shadow-2xs focus:outline-none focus:ring-2 focus:ring-[var(--admin-primary)] transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-[var(--admin-text-subtle)] hover:text-[var(--admin-text-main)]"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Action Buttons: Reset & Export CSV */}
              <div className="flex items-center gap-2 shrink-0">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] hover:bg-[var(--admin-bg-subtle)] text-xs font-semibold text-[var(--admin-text-main)] cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] hover:bg-[var(--admin-bg-subtle)] text-xs font-bold text-[var(--admin-text-main)] shadow-2xs cursor-pointer transition-colors"
                  title="Export filtered resources to CSV"
                >
                  <Download className="w-3.5 h-3.5 text-[var(--admin-primary)]" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {/* Dropdown Filters Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 pt-2 border-t border-[var(--admin-border-subtle)] text-xs">
              {/* Type Filter */}
              <div>
                <label className="block text-[10px] font-bold text-[var(--admin-text-subtle)] uppercase mb-1">
                  Type
                </label>
                <select
                  value={typeFilter}
                  onChange={(e) => {
                    setTypeFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] px-2 py-1.5 text-xs text-[var(--admin-text-main)] focus:outline-none focus:ring-1 focus:ring-[var(--admin-primary)]"
                >
                  <option value="">All Types</option>
                  {RESOURCE_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div>
                <label className="block text-[10px] font-bold text-[var(--admin-text-subtle)] uppercase mb-1">
                  Status
                </label>
                <select
                  value={approvedFilter}
                  onChange={(e) => {
                    setApprovedFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] px-2 py-1.5 text-xs text-[var(--admin-text-main)] focus:outline-none focus:ring-1 focus:ring-[var(--admin-primary)]"
                >
                  <option value="">All Statuses</option>
                  <option value="false">Pending Review</option>
                  <option value="true">Approved</option>
                </select>
              </div>

              {/* University Filter */}
              <div>
                <label className="block text-[10px] font-bold text-[var(--admin-text-subtle)] uppercase mb-1">
                  University
                </label>
                <select
                  value={universityFilter}
                  onChange={(e) => {
                    setUniversityFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] px-2 py-1.5 text-xs text-[var(--admin-text-main)] focus:outline-none focus:ring-1 focus:ring-[var(--admin-primary)]"
                >
                  <option value="">All Universities</option>
                  {allUniversities.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.shortName || u.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Semester Filter */}
              <div>
                <label className="block text-[10px] font-bold text-[var(--admin-text-subtle)] uppercase mb-1">
                  Semester
                </label>
                <select
                  value={semesterFilter}
                  onChange={(e) => {
                    setSemesterFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] px-2 py-1.5 text-xs text-[var(--admin-text-main)] focus:outline-none focus:ring-1 focus:ring-[var(--admin-primary)]"
                >
                  <option value="">All Semesters</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>
                      Semester {s}
                    </option>
                  ))}
                </select>
              </div>

              {/* Year Filter */}
              <div>
                <label className="block text-[10px] font-bold text-[var(--admin-text-subtle)] uppercase mb-1">
                  Year
                </label>
                <select
                  value={yearFilter}
                  onChange={(e) => {
                    setYearFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] px-2 py-1.5 text-xs text-[var(--admin-text-main)] focus:outline-none focus:ring-1 focus:ring-[var(--admin-primary)]"
                >
                  <option value="">All Years</option>
                  {distinctYears.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              {/* Subject Filter */}
              <div>
                <label className="block text-[10px] font-bold text-[var(--admin-text-subtle)] uppercase mb-1">
                  Subject
                </label>
                <select
                  value={subjectFilter}
                  onChange={(e) => {
                    setSubjectFilter(e.target.value);
                    setPage(1);
                  }}
                  className="w-full rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] px-2 py-1.5 text-xs text-[var(--admin-text-main)] focus:outline-none focus:ring-1 focus:ring-[var(--admin-primary)]"
                >
                  <option value="">All Subjects</option>
                  {allSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Bulk Action Bar (Visible when rows selected) */}
          {selectedIds.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-surface)] border-2 border-[var(--admin-primary)] shadow-md animate-in fade-in slide-in-from-top-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[var(--admin-primary)] text-white text-xs font-bold">
                  {selectedIds.length}
                </span>
                <span className="text-xs font-bold text-[var(--admin-text-main)]">
                  resource{selectedIds.length > 1 ? "s" : ""} selected
                </span>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => openBulkConfirm("approve")}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--admin-radius-input)] bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Approve Selected</span>
                </button>

                <button
                  type="button"
                  onClick={() => openBulkConfirm("unapprove")}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--admin-radius-input)] bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Unapprove Selected</span>
                </button>

                <button
                  type="button"
                  onClick={() => openBulkConfirm("delete")}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--admin-radius-input)] bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Selected</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="px-2.5 py-1.5 rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-subtle)] hover:bg-[var(--admin-border-subtle)] text-xs font-semibold text-[var(--admin-text-subtle)] cursor-pointer transition-colors"
                >
                  Deselect
                </button>
              </div>
            </div>
          )}

          {/* Sticky Header DataTable with Row Selection */}
          <DataTable
            columns={columns}
            data={filteredAndSortedResources}
            loading={loading}
            error={error}
            stickyHeader
            rowKey="id"
            selectedIds={selectedIds}
            onSelectionChange={(next) => setSelectedIds(Array.from(next))}
            onRetry={() => setReloadTick((t) => t + 1)}
            pagination={{
              page,
              limit: pageSize,
              total: meta?.total ?? resources.length,
              totalPages: meta?.totalPages || Math.ceil((meta?.total || 1) / pageSize),
              onPageChange: (newPage) => setPage(newPage),
              onLimitChange: (newLimit) => {
                setPageSize(newLimit);
                setPage(1);
              },
            }}
            emptyState={
              <div className="py-14 px-4 text-center max-w-md mx-auto space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500/10 via-orange-500/15 to-purple-500/10 border border-orange-500/20 text-orange-600 dark:text-amber-400 mx-auto flex items-center justify-center shadow-xs">
                  <FileText className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[var(--admin-text-main)]">
                    {hasActiveFilters ? "No matching resources" : "No study resources uploaded yet"}
                  </h3>
                  <p className="text-xs text-[var(--admin-text-subtle)] mt-1 leading-relaxed">
                    {hasActiveFilters
                      ? "No files match your search query or filter tags. Try resetting filters."
                      : "Upload past question papers, syllabi, model solutions, and downloadable PDF materials for BBA students."}
                  </p>
                </div>
                <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
                  {hasActiveFilters ? (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="px-4 py-2 rounded-[var(--admin-radius-input)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] hover:bg-[var(--admin-bg-subtle)] text-xs font-semibold text-[var(--admin-text-main)] cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={openCreateDrawer}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--admin-radius-input)] bg-[var(--admin-primary)] text-white text-xs font-bold hover:opacity-90 shadow-xs cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Upload Resource</span>
                    </button>
                  )}
                </div>
              </div>
            }
          />
        </div>
      )}

      {/* VIEW 2: Coverage Matrix */}
      {activeTab === "coverage" && (
        <div className="space-y-6">
          {/* Coverage Summary Metrics & Filter Bar */}
          <div className="p-4 rounded-[var(--admin-radius-card)] bg-[var(--admin-bg-surface)] border border-[var(--admin-border-subtle)] shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-[var(--admin-text-main)]">
                  Subject Resource Coverage Breakdown
                </h2>
                <p className="text-xs text-[var(--admin-text-subtle)] mt-0.5">
                  Green indicates at least one approved item exists. Red indicates a missing resource gap.
                </p>
              </div>

              {/* Only Gaps Toggle */}
              <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-[var(--admin-text-main)]">
                <input
                  type="checkbox"
                  checked={onlyGapsFilter}
                  onChange={(e) => setOnlyGapsFilter(e.target.checked)}
                  className="w-4 h-4 rounded border-[var(--admin-border-subtle)] text-[var(--admin-primary)] focus:ring-[var(--admin-primary)] cursor-pointer"
                />
                <span>Only subjects with gaps</span>
              </label>
            </div>

            {/* Gap Totals Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-lg border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-subtle)]">
                <p className="text-[10px] font-bold text-[var(--admin-text-subtle)] uppercase">
                  Published Subjects
                </p>
                <p className="text-lg font-extrabold text-[var(--admin-text-main)] mt-0.5">
                  {coverageData.totalPublished}
                </p>
                <p className="text-[10px] text-[var(--admin-text-subtle)] mt-0.5">
                  {coverageData.subjectsWithGapsCount} have missing files
                </p>
              </div>

              <div className="p-3 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50/60 dark:bg-rose-950/30">
                <p className="text-[10px] font-bold text-rose-700 dark:text-rose-300 uppercase">
                  Total Gaps
                </p>
                <p className="text-lg font-extrabold text-rose-600 dark:text-rose-400 mt-0.5">
                  {coverageData.totalGaps}
                </p>
                <p className="text-[10px] text-rose-600/80 dark:text-rose-400/80 mt-0.5">
                  Required approved items
                </p>
              </div>

              <div className="p-3 rounded-lg border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-subtle)]">
                <p className="text-[10px] font-bold text-[var(--admin-text-subtle)] uppercase">
                  Missing Breakdown
                </p>
                <div className="flex items-center gap-2 mt-1 text-[11px] font-semibold text-[var(--admin-text-main)]">
                  <span>Syllabi: <strong className="text-rose-600">{coverageData.missingSyllabi}</strong></span>
                  <span>•</span>
                  <span>Papers: <strong className="text-rose-600">{coverageData.missingPastPapers}</strong></span>
                </div>
                <p className="text-[10px] text-[var(--admin-text-subtle)] mt-0.5">
                  Model Papers: <strong className="text-rose-600">{coverageData.missingModelPapers}</strong>
                </p>
              </div>

              <div className="p-3 rounded-lg border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-subtle)]">
                <p className="text-[10px] font-bold text-[var(--admin-text-subtle)] uppercase">
                  Total Gaps Summary
                </p>
                <p className="text-xs font-bold text-[var(--admin-text-main)] mt-1">
                  {coverageData.totalGaps === 0 ? (
                    <span className="text-emerald-600">All subjects fully covered!</span>
                  ) : (
                    <span className="text-amber-600 dark:text-amber-400">
                      {coverageData.totalGaps} missing across {coverageData.subjectsWithGapsCount} subjects
                    </span>
                  )}
                </p>
                <p className="text-[10px] text-[var(--admin-text-subtle)] mt-0.5">
                  Click any red button below to upload
                </p>
              </div>
            </div>
          </div>

          {/* Grouped Semester Matrix Cards */}
          <div className="space-y-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => {
              const semSubjects = coverageData.semesterGroups[sem] || [];
              if (semSubjects.length === 0) return null;

              return (
                <div
                  key={sem}
                  className="rounded-[var(--admin-radius-card)] border border-[var(--admin-border-subtle)] bg-[var(--admin-bg-surface)] overflow-hidden shadow-2xs"
                >
                  <div className="px-4 py-3 bg-[var(--admin-bg-subtle)] border-b border-[var(--admin-border-subtle)] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-[var(--admin-primary)]" />
                      <h3 className="text-xs font-extrabold text-[var(--admin-text-main)] uppercase tracking-wider">
                        Semester {sem}
                      </h3>
                    </div>
                    <span className="text-[11px] font-semibold text-[var(--admin-text-subtle)]">
                      {semSubjects.length} subject{semSubjects.length > 1 ? "s" : ""}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-[var(--admin-text-main)]">
                      <thead className="border-b border-[var(--admin-border-subtle)] bg-[var(--admin-bg-subtle)]/50 text-[11px] font-semibold text-[var(--admin-text-subtle)] uppercase">
                        <tr>
                          <th className="px-4 py-2.5">Subject</th>
                          <th className="px-4 py-2.5">University</th>
                          <th className="px-4 py-2.5 text-center">Syllabus</th>
                          <th className="px-4 py-2.5 text-center">Past Paper</th>
                          <th className="px-4 py-2.5 text-center">Model Paper</th>
                          <th className="px-4 py-2.5 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--admin-border-subtle)]">
                        {semSubjects.map((sub) => {
                          const syl = sub.counts.syllabus;
                          const pp = sub.counts.past_paper;
                          const mp = sub.counts.model_paper;

                          return (
                            <tr
                              key={sub.id}
                              className="hover:bg-[var(--admin-bg-subtle)]/50 transition-colors"
                            >
                              <td className="px-4 py-3">
                                <Link
                                  href={`/admin/subjects/${sub.id}`}
                                  className="font-bold text-xs text-[var(--admin-text-main)] hover:underline block"
                                >
                                  {sub.name}
                                </Link>
                                {sub.code && (
                                  <span className="text-[10px] font-mono text-[var(--admin-text-subtle)]">
                                    {sub.code}
                                  </span>
                                )}
                              </td>

                              <td className="px-4 py-3 text-xs text-[var(--admin-text-subtle)] whitespace-nowrap">
                                {sub.university?.shortName || sub.university?.name || "—"}
                              </td>

                              {/* Syllabus Cell */}
                              <td className="px-4 py-3 text-center">
                                {syl > 0 ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 shadow-2xs">
                                    <Check className="w-3 h-3" />
                                    <span>{syl}</span>
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => openCreateDrawerWithPrefill(sub, "syllabus")}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800 hover:bg-rose-200 dark:hover:bg-rose-900/80 transition-colors cursor-pointer shadow-2xs"
                                    title={`Click to add syllabus for ${sub.name}`}
                                  >
                                    <Plus className="w-3 h-3" />
                                    <span>0 (Missing)</span>
                                  </button>
                                )}
                              </td>

                              {/* Past Paper Cell */}
                              <td className="px-4 py-3 text-center">
                                {pp > 0 ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 shadow-2xs">
                                    <Check className="w-3 h-3" />
                                    <span>{pp}</span>
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => openCreateDrawerWithPrefill(sub, "past_paper")}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800 hover:bg-rose-200 dark:hover:bg-rose-900/80 transition-colors cursor-pointer shadow-2xs"
                                    title={`Click to add past paper for ${sub.name}`}
                                  >
                                    <Plus className="w-3 h-3" />
                                    <span>0 (Missing)</span>
                                  </button>
                                )}
                              </td>

                              {/* Model Paper Cell */}
                              <td className="px-4 py-3 text-center">
                                {mp > 0 ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 shadow-2xs">
                                    <Check className="w-3 h-3" />
                                    <span>{mp}</span>
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => openCreateDrawerWithPrefill(sub, "model_paper")}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800 hover:bg-rose-200 dark:hover:bg-rose-900/80 transition-colors cursor-pointer shadow-2xs"
                                    title={`Click to add model paper for ${sub.name}`}
                                  >
                                    <Plus className="w-3 h-3" />
                                    <span>0 (Missing)</span>
                                  </button>
                                )}
                              </td>

                              {/* Gaps / Status */}
                              <td className="px-4 py-3 text-right">
                                {sub.gaps === 0 ? (
                                  <Badge variant="success" size="sm">
                                    Complete
                                  </Badge>
                                ) : (
                                  <Badge variant="danger" size="sm">
                                    {sub.gaps} Gap{sub.gaps > 1 ? "s" : ""}
                                  </Badge>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
