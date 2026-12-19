<script lang="ts">
  import { Camera, Link, Trash2, Upload } from "lucide-svelte";
  import { toast } from "#lib/toast";
  import { extractErrorMessage } from "#lib/error";
  import { AvatarImage } from "#lib/components/ui";

  let {
    avatar = $bindable<string | undefined>(undefined),
    isUploading = $bindable(false),
    uploadMessage = $bindable(""),
    uploadIsSuccess = $bindable(false),
    imageUrlInput = $bindable(""),
    showUrlInput = $bindable(false),
  }: {
    avatar: string | undefined;
    isUploading: boolean;
    uploadMessage: string;
    uploadIsSuccess: boolean;
    imageUrlInput: string;
    showUrlInput: boolean;
  } = $props();

  let isDraggingPhoto = $state(false);

  async function uploadImageFile(file: File) {
    if (
      !file.type.startsWith("image/") &&
      !file.name.match(/\.(jpe?g|png|webp|gif|svg)$/i)
    ) {
      toast.error("กรุณาเลือกไฟล์รูปภาพ (JPG, PNG, WebP, GIF, SVG)");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("ขนาดไฟล์ภาพใหญ่เกิน 10MB กรุณาเลือกไฟล์ที่มีขนาดเล็กลง");
      return;
    }

    isUploading = true;
    uploadMessage = "กำลังอัปโหลดและบันทึกรูปภาพลงเซิร์ฟเวอร์...";
    uploadIsSuccess = false;

    try {
      avatar = URL.createObjectURL(file);
    } catch {
      /* ignore preview failures */
    }

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json().catch(() => null);
      if (res.ok && data?.success && data?.url) {
        avatar = data.url;
        uploadIsSuccess = true;
        uploadMessage = `✓ บันทึกรูปภาพลงเซิร์ฟเวอร์เรียบร้อย (${data.filename})`;
        toast.success("อัปโหลดรูปภาพเรียบร้อยแล้ว");
      } else {
        throw new Error(extractErrorMessage(data, "การอัปโหลดไฟล์ล้มเหลว"));
      }
    } catch (err) {
      console.error("Upload failed:", err);
      uploadIsSuccess = false;
      uploadMessage = "เกิดข้อผิดพลาดในการอัปโหลด: " + (err as Error).message;
      toast.error("ไม่สามารถอัปโหลดรูปภาพได้: " + (err as Error).message);
    } finally {
      isUploading = false;
    }
  }

  function handleFileInput(e: Event) {
    const target = e.target as HTMLInputElement;
    const file = target.files?.[0];
    if (file) {
      uploadImageFile(file);
    }
    target.value = "";
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    isDraggingPhoto = false;
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      uploadImageFile(file);
    }
  }

  function removeAvatar() {
    avatar = undefined;
    imageUrlInput = "";
    uploadMessage = "";
    toast.info("ลบรูปโปรไฟล์ออกแล้ว");
  }

  function applyImageUrl() {
    const trimmed = imageUrlInput.trim();
    if (trimmed) {
      avatar = trimmed;
      uploadIsSuccess = true;
      uploadMessage = "✓ ใช้งานรูปภาพจากลิงก์ URL เรียบร้อย";
      toast.info("ใช้งานรูปภาพจากลิงก์ URL แล้ว");
    }
  }
</script>

<div class="rounded-xl border border-border bg-muted/70 p-4">
  <div class="flex items-center justify-between mb-2">
    <span class="text-xs font-bold text-foreground flex items-center gap-1.5">
      <Camera size={14} class="text-muted-foreground" />
      รูปถ่ายสมาชิก (Profile Picture)
    </span>
    <span class="text-[11px] text-muted-foreground">
      บันทึกลงเซิร์ฟเวอร์จริง (Server Storage: /data/uploads)
    </span>
  </div>

  <div class="flex flex-col sm:flex-row items-center gap-4">
    <div
      role="region"
      aria-label="Dropzone รูปโปรไฟล์"
      class="relative size-20 shrink-0 rounded-2xl border-2 border-dashed {isDraggingPhoto
        ? 'border-foreground bg-muted'
        : 'border-border bg-card'} grid place-items-center overflow-hidden shadow-xs"
      ondragover={(e) => {
        e.preventDefault();
        isDraggingPhoto = true;
      }}
      ondragleave={() => (isDraggingPhoto = false)}
      ondrop={handleDrop}
    >
      {#if isUploading}
        <div
          class="size-full animate-pulse bg-muted border border-border rounded-xl flex items-center justify-center p-2"
          aria-busy="true"
          aria-label="กำลังอัปโหลดรูปภาพ"
        >
          <div class="size-8 rounded-lg bg-background/60"></div>
          <span class="sr-only">กำลังอัปโหลดรูปภาพ</span>
        </div>
      {:else if avatar}
        <AvatarImage
          src={avatar}
          alt="Avatar Preview"
          class="size-full"
        />
      {:else}
        <div class="flex flex-col items-center text-muted-foreground">
          <Camera size={22} />
          <span class="text-[9px] mt-1 font-medium">ยังไม่มีรูป</span>
        </div>
      {/if}
    </div>

    <div class="flex-1 space-y-2 w-full">
      <div class="flex flex-wrap items-center gap-2">
        <label
          class="inline-flex items-center gap-1.5 rounded-xl bg-foreground px-3.5 py-2 text-xs font-semibold text-background shadow-xs hover:bg-foreground/90 transition-colors cursor-pointer {isUploading
            ? 'opacity-60 pointer-events-none'
            : ''}"
        >
          <Upload size={14} />
          <span>{isUploading ? "กำลังอัปโหลด..." : avatar ? "เปลี่ยนรูปภาพ (จากเครื่อง)" : "อัปโหลดรูปภาพ (จากเครื่อง)"}</span>
          <input
            type="file"
            accept="image/*"
            class="hidden"
            disabled={isUploading}
            onchange={handleFileInput}
          />
        </label>

        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
          onclick={() => (showUrlInput = !showUrlInput)}
        >
          <Link size={13} />
          <span>{showUrlInput ? "ซ่อนช่อง URL" : "ใส่ลิงก์รูปภาพ (URL)"}</span>
        </button>

        {#if avatar}
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-xl border border-border bg-muted px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted/80 transition-colors cursor-pointer"
            onclick={removeAvatar}
          >
            <Trash2 size={13} />
            <span>ลบรูปภาพ</span>
          </button>
        {/if}
      </div>

      {#if showUrlInput}
        <div class="flex items-center gap-1.5 pt-1">
          <input
            type="url"
            bind:value={imageUrlInput}
            placeholder="https://... หรือ /images/avatar.jpg"
            class="flex-1 rounded-lg border border-input bg-card px-2.5 py-1.5 text-xs text-foreground focus:border-ring focus:outline-hidden"
          />
          <button
            type="button"
            class="rounded-lg bg-foreground px-3 py-1.5 text-xs font-semibold text-background hover:bg-foreground/90 transition-colors cursor-pointer"
            onclick={applyImageUrl}
          >
            ใช้รูปนี้
          </button>
        </div>
      {/if}

      {#if uploadMessage}
        <p class="text-[11px] font-medium {uploadIsSuccess ? 'text-foreground font-semibold' : 'text-muted-foreground'}">
          {uploadMessage}
        </p>
      {:else}
        <p class="text-[11px] text-muted-foreground">
          รองรับไฟล์ภาพ JPG, PNG, WebP (สูงสุด 10MB) หรือลากไฟล์มาวางในช่องได้ทันที
        </p>
      {/if}
    </div>
  </div>
</div>
