<script setup lang="ts">
import type { ApiErrorPayload, LinkRecord } from '~/types/link';

const API_BASE_URL = 'http://localhost:4000';

const urlInput = ref<string>('');
const aliasInput = ref<string>('');
const createdLink = ref<LinkRecord | null>(null);
const isSubmitting = ref<boolean>(false);
const errorMessage = ref<string>('');
const copied = ref<boolean>(false);

let copyResetTimer: ReturnType<typeof setTimeout> | undefined;

function buildShortUrl(shortCode: string): string {
  return `${API_BASE_URL}/${shortCode}`;
}

const {
  data: links,
  pending: isLoadingLinks,
  error: linksError,
  refresh: refreshLinks,
} = await useFetch<LinkRecord[]>(`${API_BASE_URL}/api/links`, {
  default: () => [],
});

const shortUrl = computed<string>(() => {
  if (!createdLink.value) {
    return '';
  }
  return buildShortUrl(createdLink.value.short_code);
});

function extractErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'data' in error) {
    const data = (error as { data?: unknown }).data;
    if (typeof data === 'object' && data !== null && 'error' in data) {
      const message = (data as ApiErrorPayload).error;
      if (typeof message === 'string' && message.length > 0) {
        return message;
      }
    }
  }
  if (error instanceof Error && error.message.length > 0) {
    return error.message;
  }
  return 'Failed to shorten URL. Please try again.';
}

async function shortenUrl(): Promise<void> {
  const trimmedUrl = urlInput.value.trim();
  const trimmedAlias = aliasInput.value.trim();
  errorMessage.value = '';
  copied.value = false;

  if (!trimmedUrl) {
    errorMessage.value = 'Please enter a valid http:// or https:// URL.';
    return;
  }

  isSubmitting.value = true;

  try {
    const payload = trimmedAlias
      ? { url: trimmedUrl, alias: trimmedAlias }
      : { url: trimmedUrl };

    const record = await $fetch<LinkRecord>(`${API_BASE_URL}/api/links`, {
      method: 'POST',
      body: payload,
    });
    createdLink.value = record;
    urlInput.value = '';
    aliasInput.value = '';
    await refreshLinks();
  } catch (error: unknown) {
    errorMessage.value = extractErrorMessage(error);
  } finally {
    isSubmitting.value = false;
  }
}

async function copyShortUrl(): Promise<void> {
  if (!shortUrl.value || !import.meta.client) {
    return;
  }

  try {
    await navigator.clipboard.writeText(shortUrl.value);
    copied.value = true;
    if (copyResetTimer !== undefined) {
      clearTimeout(copyResetTimer);
    }
    copyResetTimer = setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch {
    errorMessage.value = 'Unable to copy to clipboard. Please copy the link manually.';
  }
}

onBeforeUnmount(() => {
  if (copyResetTimer !== undefined) {
    clearTimeout(copyResetTimer);
  }
});
</script>

<template>
  <main class="mx-auto max-w-4xl px-4 py-12">
    <header class="mb-8">
      <h1 class="text-3xl font-bold tracking-tight text-white">
        URL Shortener
      </h1>
      <p class="mt-2 text-sm text-slate-400">
        Paste a long URL to generate a fast, trackable short link.
      </p>
    </header>

    <section class="rounded-xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg">
      <form class="space-y-4" @submit.prevent="shortenUrl">
        <div>
          <label
            for="url-input"
            class="mb-2 block text-sm font-medium text-slate-200"
          >
            Destination URL
          </label>
          <div class="flex flex-col gap-3 sm:flex-row">
            <input
              id="url-input"
              v-model="urlInput"
              type="url"
              required
              placeholder="https://example.com/some/very/long/path"
              :disabled="isSubmitting"
              class="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-60"
            >
            <button
              type="submit"
              :disabled="isSubmitting"
              class="shrink-0 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {{ isSubmitting ? 'Shortening...' : 'Shorten URL' }}
            </button>
          </div>
        </div>

        <div>
          <label
            for="alias-input"
            class="mb-2 block text-sm font-medium text-slate-200"
          >
            Custom Alias <span class="text-xs font-normal text-slate-400">(optional)</span>
          </label>
          <div class="flex items-center rounded-lg border border-slate-700 bg-slate-950 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/30">
            <span class="select-none border-r border-slate-800 px-3 py-2.5 text-xs text-slate-400">
              {{ API_BASE_URL }}/
            </span>
            <input
              id="alias-input"
              v-model="aliasInput"
              type="text"
              minlength="3"
              maxlength="32"
              pattern="[A-Za-z0-9_-]{3,32}"
              placeholder="my-custom-alias"
              :disabled="isSubmitting"
              class="w-full bg-transparent px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none disabled:opacity-60"
            >
          </div>
          <p class="mt-1.5 text-xs text-slate-400">
            Leave blank for an auto-generated code, or use 3–32 letters, numbers, hyphens, or underscores.
          </p>
        </div>

        <p
          v-if="errorMessage"
          role="alert"
          class="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-sm text-rose-300"
        >
          {{ errorMessage }}
        </p>
      </form>

      <div
        v-if="createdLink"
        class="mt-6 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4"
      >
        <p class="text-xs font-medium uppercase tracking-wider text-emerald-300">
          Short Link Ready
        </p>
        <div class="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <a
            :href="shortUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="truncate text-base font-semibold text-white underline decoration-emerald-400/60 underline-offset-4 hover:text-emerald-200"
          >
            {{ shortUrl }}
          </a>
          <button
            type="button"
            class="shrink-0 rounded-md border border-emerald-400/40 bg-emerald-600/20 px-3.5 py-1.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-600/35"
            @click="copyShortUrl"
          >
            {{ copied ? 'Copied!' : 'Copy to Clipboard' }}
          </button>
        </div>
        <p class="mt-2 truncate text-xs text-slate-400">
          Target: {{ createdLink.original_url }}
        </p>
      </div>
    </section>

    <section class="mt-8 rounded-xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg">
      <div class="mb-4 flex items-center justify-between gap-4">
        <div>
          <h2 class="text-lg font-semibold text-white">
            Recent Links
          </h2>
          <p class="text-xs text-slate-400">
            Click a short URL to test the redirect and increment its click count.
          </p>
        </div>
        <button
          type="button"
          :disabled="isLoadingLinks"
          class="rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
          @click="refreshLinks()"
        >
          {{ isLoadingLinks ? 'Refreshing...' : 'Refresh' }}
        </button>
      </div>

      <p
        v-if="linksError"
        role="alert"
        class="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-sm text-rose-300"
      >
        Unable to load links. Make sure the backend is running on {{ API_BASE_URL }}.
      </p>

      <div
        v-else-if="isLoadingLinks && links.length === 0"
        class="py-8 text-center text-sm text-slate-400"
      >
        Loading links...
      </div>

      <div
        v-else-if="links.length === 0"
        class="rounded-lg border border-dashed border-slate-800 py-8 text-center text-sm text-slate-400"
      >
        No shortened links yet. Create one above to get started.
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full border-collapse text-left text-sm">
          <thead>
            <tr class="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
              <th class="pb-3 pr-4 font-medium">
                Short URL
              </th>
              <th class="pb-3 pr-4 font-medium">
                Original URL
              </th>
              <th class="pb-3 text-right font-medium">
                Clicks
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/80">
            <tr
              v-for="link in links"
              :key="link.id"
              class="transition hover:bg-slate-800/40"
            >
              <td class="whitespace-nowrap py-3 pr-4 font-medium">
                <a
                  :href="buildShortUrl(link.short_code)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-indigo-400 underline decoration-indigo-400/50 underline-offset-4 hover:text-indigo-300"
                >
                  {{ buildShortUrl(link.short_code) }}
                </a>
              </td>
              <td class="max-w-md py-3 pr-4 text-slate-300">
                <span class="block truncate" :title="link.original_url">
                  {{ link.original_url }}
                </span>
              </td>
              <td class="whitespace-nowrap py-3 text-right font-semibold tabular-nums text-slate-100">
                {{ link.clicks }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </main>
</template>
