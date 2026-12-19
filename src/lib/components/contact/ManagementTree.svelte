<script lang="ts">
  import { onMount } from "svelte";
  import {
    initialOrgChart,
    initialRetiredMembers,
    type OrgNode,
    type OrgChartData,
    updateNodeInTree,
    deleteNodeFromTree,
    addNodeToTree,
    flattenAllNodes,
  } from "#lib/data/orgChart";
  import { toast } from "#lib/toast";
  import {
    downloadOrgChartJson,
    filterOrgNodes,
    loadOrgChartFromStorage,
    resetOrgChartOnServer,
    saveOrgChartToServer,
    saveOrgChartToStorage,
  } from "./orgTreeHelpers";
  import ManagementToolbar from "./ManagementToolbar.svelte";
  import ManagementSkeleton from "./ManagementSkeleton.svelte";
  import ManagementTreeView from "./ManagementTreeView.svelte";
  import ManagementGridView from "./ManagementGridView.svelte";
  import ManagementRetiredView from "./ManagementRetiredView.svelte";
  import OrgPinModal from "./OrgPinModal.svelte";
  import OrgNodeDetailModal from "./OrgNodeDetailModal.svelte";
  import OrgNodeEditModal from "./OrgNodeEditModal.svelte";

  let chart = $state<OrgNode>(initialOrgChart);
  let retiredMembers = $state<OrgNode[]>(initialRetiredMembers);
  let hasUnsavedChanges = $state(false);
  let isSaving = $state(false);
  let isLoadingChart = $state(true);

  let viewMode = $state<"tree" | "grid" | "retired">("tree");
  let selectedCategory = $state<string>("all");
  let searchQuery = $state("");
  let selectedNode = $state<OrgNode | null>(null);
  let collapsedNodes = $state<Record<string, boolean>>({});
  let zoomScale = $state(1);

  let isEditMode = $state(false);
  let showPinModal = $state(false);
  let showEditModal = $state(false);
  let nodeToEdit = $state<OrgNode | null>(null);
  let isAddingRetiredMember = $state(false);
  let addParentId = $state<string | undefined>(undefined);

  let allActiveNodes = $derived(flattenAllNodes(chart));
  let availableParents = $derived(
    allActiveNodes.map((n) => ({ id: n.id, name: n.name, role: n.role })),
  );
  const allDisplayNodes = $derived([...allActiveNodes, ...retiredMembers]);
  const filteredNodes = $derived(
    filterOrgNodes(allDisplayNodes, selectedCategory, searchQuery),
  );

  onMount(async () => {
    try {
      const res = await fetch("/api/org-chart");
      if (res.ok) {
        const data: OrgChartData = await res.json();
        if (data && data.chart && Array.isArray(data.retiredMembers)) {
          chart = data.chart;
          retiredMembers = data.retiredMembers;
          saveOrgChartToStorage({
            chart: data.chart,
            retiredMembers: data.retiredMembers,
          });
          return;
        }
      }
    } catch {
      /* Fallback to localStorage */
    } finally {
      isLoadingChart = false;
    }

    const local = loadOrgChartFromStorage();
    if (local) {
      chart = local.chart;
      retiredMembers = local.retiredMembers;
    }
  });

  async function handleSaveServer() {
    isSaving = true;
    try {
      const result = await saveOrgChartToServer(chart, retiredMembers);
      if (result.ok) {
        hasUnsavedChanges = false;
        saveOrgChartToStorage({ chart, retiredMembers });
        toast.success("บันทึกผังโครงสร้างการบริหารลงเซิร์ฟเวอร์เรียบร้อยแล้ว");
      } else {
        toast.error(result.error || "เกิดข้อผิดพลาดในการบันทึกข้อมูล");
      }
    } catch (err) {
      toast.error(
        "ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้: " + (err as Error).message,
      );
    } finally {
      isSaving = false;
    }
  }

  async function handleResetServer() {
    if (
      !confirm(
        "คุณต้องการรีเซ็ตผังการบริหารและสมาชิกเกษียณอายุกลับเป็นค่าเริ่มต้นบนเซิร์ฟเวอร์ใช่หรือไม่?",
      )
    ) {
      return;
    }
    isSaving = true;
    try {
      const result = await resetOrgChartOnServer();
      if (result.ok && result.data) {
        chart = result.data.chart;
        retiredMembers = result.data.retiredMembers;
        hasUnsavedChanges = false;
        saveOrgChartToStorage({ chart, retiredMembers });
        toast.success("รีเซ็ตผังการบริหารเป็นค่าเริ่มต้นสำเร็จ");
      } else {
        toast.error(result.error || "เกิดข้อผิดพลาดในการรีเซ็ตผัง");
      }
    } catch {
      toast.error("ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์เพื่อรีเซ็ตได้");
    } finally {
      isSaving = false;
    }
  }

  function handleExportJson() {
    downloadOrgChartJson(chart, retiredMembers);
    toast.success("ส่งออกไฟล์ผังการบริหาร (JSON) เรียบร้อยแล้ว");
  }

  function handleImportJson(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsed = JSON.parse(content);
        if (!parsed.chart || !Array.isArray(parsed.retiredMembers)) {
          toast.error(
            'รูปแบบไฟล์ JSON ไม่ถูกต้อง: จำเป็นต้องมีโครงสร้าง "chart" และ "retiredMembers"',
          );
          return;
        }

        if (
          confirm(
            `คุณต้องการนำเข้าไฟล์ผังการบริหาร (${parsed.retiredMembers.length} สมาชิกเกษียณ) ใช่หรือไม่?`,
          )
        ) {
          chart = parsed.chart;
          retiredMembers = parsed.retiredMembers;
          hasUnsavedChanges = true;
          saveOrgChartToStorage({ chart, retiredMembers });
          toast.success(
            'นำเข้าข้อมูลสำเร็จ! กรุณากด "บันทึกลงเซิร์ฟเวอร์" เพื่อยืนยัน',
          );
        }
      } catch (err) {
        toast.error(
          "ไฟล์ JSON เสียหายหรือไม่ถูกต้อง: " + (err as Error).message,
        );
      }
    };
    reader.readAsText(file);
  }

  function openAddModal(isRetired = false, parentId?: string) {
    nodeToEdit = null;
    isAddingRetiredMember = isRetired;
    addParentId = parentId;
    showEditModal = true;
  }

  function openEditModal(node: OrgNode) {
    nodeToEdit = node;
    isAddingRetiredMember = Boolean(node.isRetired);
    addParentId = undefined;
    showEditModal = true;
  }

  async function handleDeleteNode(targetId: string, isRetired = false) {
    if (!confirm("คุณแน่ใจหรือไม่ว่าต้องการลบตำแหน่ง/สมาชิกนี้?")) return;

    if (isRetired) {
      retiredMembers = retiredMembers.filter((m) => m.id !== targetId);
    } else {
      if (chart.id === targetId) {
        toast.error("ไม่สามารถลบตำแหน่งสูงสุดของผังบริหารได้");
        return;
      }
      chart = deleteNodeFromTree(chart, targetId);
    }
    saveOrgChartToStorage({ chart, retiredMembers });

    try {
      const result = await saveOrgChartToServer(
        chart,
        retiredMembers,
        "ลบข้อมูลในเครื่องแล้ว แต่ไม่สามารถบันทึกลงเซิร์ฟเวอร์ได้",
      );
      if (result.ok) {
        hasUnsavedChanges = false;
        toast.success("ลบข้อมูลสมาชิกเรียบร้อยแล้ว");
      } else {
        hasUnsavedChanges = true;
        toast.error(
          result.error ||
            "ลบข้อมูลในเครื่องแล้ว แต่ไม่สามารถบันทึกลงเซิร์ฟเวอร์ได้",
        );
      }
    } catch {
      hasUnsavedChanges = true;
      toast.error("ลบข้อมูลในเครื่องแล้ว แต่ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    }
  }

  async function handleSaveNode(updated: OrgNode, parentId?: string) {
    if (updated.isRetired) {
      const existingIdx = retiredMembers.findIndex((m) => m.id === updated.id);
      if (existingIdx >= 0) {
        retiredMembers[existingIdx] = updated;
        retiredMembers = [...retiredMembers];
      } else {
        retiredMembers = [...retiredMembers, updated];
      }
    } else {
      const isExisting = allActiveNodes.some((n) => n.id === updated.id);
      if (isExisting) {
        chart = updateNodeInTree(chart, updated);
      } else {
        chart = addNodeToTree(chart, parentId || chart.id, updated);
      }
    }
    saveOrgChartToStorage({ chart, retiredMembers });

    try {
      const result = await saveOrgChartToServer(
        chart,
        retiredMembers,
        "บันทึกข้อมูลในเครื่องแล้ว แต่เซิร์ฟเวอร์ปฏิเสธการบันทึก",
      );
      if (result.ok) {
        hasUnsavedChanges = false;
        toast.success(`บันทึกข้อมูล "${updated.name}" เรียบร้อยแล้ว`);
      } else {
        hasUnsavedChanges = true;
        toast.error(
          result.error ||
            "บันทึกข้อมูลในเครื่องแล้ว แต่เซิร์ฟเวอร์ปฏิเสธการบันทึก",
        );
      }
    } catch {
      hasUnsavedChanges = true;
      toast.error("บันทึกข้อมูลในเครื่องแล้ว แต่ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    }
  }

  function toggleCollapse(id: string, e: MouseEvent) {
    e.stopPropagation();
    collapsedNodes[id] = !collapsedNodes[id];
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape") {
      selectedNode = null;
      showPinModal = false;
      showEditModal = false;
    }
  }
</script>

<svelte:window onkeydown={handleKeyDown} />

<section class="management-tree-section mb-14" aria-label="CSNIS Management Tree">
  <ManagementToolbar
    bind:viewMode
    bind:searchQuery
    bind:selectedCategory
    bind:isEditMode
    {hasUnsavedChanges}
    {isSaving}
    totalDisplayNodes={allDisplayNodes.length}
    retiredCount={retiredMembers.length}
    onopenpin={() => (showPinModal = true)}
    onopenadd={(isRetired) => openAddModal(isRetired)}
    onsaveserver={handleSaveServer}
    onexportjson={handleExportJson}
    onimportjson={handleImportJson}
    onresetserver={handleResetServer}
  />

  {#if isLoadingChart}
    <ManagementSkeleton />
  {:else if viewMode === "tree"}
    <ManagementTreeView
      {chart}
      {collapsedNodes}
      bind:zoomScale
      {isEditMode}
      ontogglecollapse={toggleCollapse}
      onselect={(node) => (selectedNode = node)}
      onedit={openEditModal}
      onadd={(parentId) => openAddModal(false, parentId)}
      ondelete={(id) => handleDeleteNode(id, false)}
    />
  {:else if viewMode === "grid"}
    <ManagementGridView
      nodes={filteredNodes}
      rootId={chart.id}
      {isEditMode}
      onselect={(node) => (selectedNode = node)}
      onedit={openEditModal}
      ondelete={(id, isRetired) => handleDeleteNode(id, isRetired)}
    />
  {:else if viewMode === "retired"}
    <ManagementRetiredView
      {retiredMembers}
      {isEditMode}
      onselect={(node) => (selectedNode = node)}
      onaddretired={() => openAddModal(true)}
      onedit={openEditModal}
      ondelete={(id) => handleDeleteNode(id, true)}
    />
  {/if}
</section>

<OrgPinModal
  bind:open={showPinModal}
  onsuccess={() => {
    isEditMode = true;
  }}
/>

<OrgNodeDetailModal
  bind:selectedNode
  {isEditMode}
  onedit={openEditModal}
/>

<OrgNodeEditModal
  open={showEditModal}
  node={nodeToEdit}
  {availableParents}
  isAddingRetired={isAddingRetiredMember}
  defaultParentId={addParentId}
  onsave={handleSaveNode}
  onclose={() => {
    showEditModal = false;
    nodeToEdit = null;
  }}
/>
