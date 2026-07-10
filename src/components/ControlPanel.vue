<template>
    <div ref="rootRef" class="p-[10px] border-4 border-double">
        <NButton type="primary" @click="$emit('restart')">重新开始</NButton>
        <div class="flex flex-col gap-2 w-100 items-center m-auto">
                <div ref="upWrap">
                    <NButton @click="$emit('movePlayer', 'ArrowUp')">
                        <template #icon>
                            <NIcon><ArrowUpIcon /></NIcon>
                        </template>
                    </NButton>
                </div>
                <div class="flex gap-4">
                    <div ref="leftWrap">
                        <NButton @click="$emit('movePlayer', 'ArrowLeft')">
                            <template #icon>
                                <NIcon><ArrowLeftIcon /></NIcon>
                            </template>
                        </NButton>
                    </div>
                    <div ref="rightWrap">
                        <NButton @click="$emit('movePlayer', 'ArrowRight')">
                            <template #icon>
                                <NIcon><ArrowRightIcon /></NIcon>
                            </template>
                        </NButton>
                    </div>
                </div>
                <div ref="downWrap">
                    <NButton @click="$emit('movePlayer', 'ArrowDown')">
                        <template #icon>
                            <NIcon><ArrowDownIcon /></NIcon>
                        </template>
                    </NButton>
                </div>
                
        </div>
          <n-space vertical>
            <n-slider v-model:value="value" :step="1">
                <template #thumb>
                    <n-icon-wrapper :size="24" :border-radius="12">
                    <n-icon :size="18" :component="Cat" />
                    </n-icon-wrapper>
                </template>
            </n-slider>
            <n-input-number v-model:value="value" size="small" />
        </n-space>
    </div>

</template>
<script setup lang="ts">
import { NButton, NIcon, NSlider, NInputNumber, NSpace, NIconWrapper } from 'naive-ui'
import { Cat } from '@vicons/fa'
import { ArrowUp as ArrowUpIcon, ArrowDown as ArrowDownIcon, ArrowLeft as ArrowLeftIcon, ArrowRight as ArrowRightIcon } from '@vicons/fa'

const emits = defineEmits(['restart', 'movePlayer'])

const value = ref(1)

const upWrap = ref<HTMLDivElement | null>(null)
const downWrap = ref<HTMLDivElement | null>(null)
const leftWrap = ref<HTMLDivElement | null>(null)
const rightWrap = ref<HTMLDivElement | null>(null)

function focusByKey(key: string) {
  const map: Record<string, HTMLDivElement | null> = {
    ArrowUp: upWrap.value,
    ArrowDown: downWrap.value,
    ArrowLeft: leftWrap.value,
    ArrowRight: rightWrap.value
  }
  const wrap = map[key]
  const btn = wrap?.querySelector('button') as HTMLButtonElement | null
  btn?.focus()
}

function onKeydown(e: KeyboardEvent) {
  const key = e.key
  if (key !== 'ArrowUp' && key !== 'ArrowDown' && key !== 'ArrowLeft' && key !== 'ArrowRight') return
  focusByKey(key)
}

onMounted(() => {
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
})

</script>
