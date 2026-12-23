import { css } from "molcss"
import { For, Show } from "solid-js"
import { Tag } from "./Tag"
import { Tooltip } from "./Tooltip"

const tagList__root = css`
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
`

const tagList__moreTagsIndicator = css`
  padding-inline: 8px;
  padding-block: 2px;
  font-size: 14px;
  background-color: var(--surface1);
  border-radius: 6px;
`

interface ITagListProps {
  tags$: {color: string, name: string}[]
  limit$?: number
  class$?: string
}

export function TagList(props: ITagListProps) {
  const displayedTags = () => {
    if (!props.limit$) return props.tags$
    if (props.limit$ === props.tags$.length) return props.tags$

    const newTags: ITagListProps["tags$"] = []
    for (let i = 0; i < props.limit$; i++) {
      newTags[i] = props.tags$[i]
    }

    return newTags
  }

  const getRemainingTags = () => props.tags$.length - props.limit$!
  const shouldShowMoreTagsIndicator = () => props.limit$ !== undefined && getRemainingTags() >= 1

  return (
    <div class={`${tagList__root} ${props.class$ ?? ""}`}>
      <For each={displayedTags()}>
        {it => (
          <Tag color$={it.color}>
            {it.name}
          </Tag>
        )}
      </For>

      <Show when={shouldShowMoreTagsIndicator()}>
        <Tooltip label$={
          <div class={css`display: flex; gap: 10px; flex-wrap: wrap;`}>
            <For each={props.tags$}>
              {it => (
                <Tag color$={it.color}>
                  {it.name}
                </Tag>
              )}
            </For>
          </div>
        }>
          <div class={tagList__moreTagsIndicator}>
            +{getRemainingTags()}
          </div>
        </Tooltip>
      </Show>
    </div>
  )
}