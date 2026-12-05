import React from 'react';
import {
  Button,
  ScrollArea,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from 'glisse';
import type { LayerItem, McpActionEntry } from '../constants';
import { EyeIcon, PlayIcon, RedoIcon, RefreshIcon, TrashIcon, UndoIcon } from '../icons';

interface AppSidebarProps {
  layers: LayerItem[];
  selectedLayer: string | null;
  onSelectLayer: (layerName: string) => void;
  onRefreshLayers: () => void;
  undoing: boolean;
  redoing: boolean;
  onHistory: (action: 'undo' | 'redo') => void;
  actionHistory: McpActionEntry[];
  rerunningIdx: number | null;
  onRerunAction: (entry: McpActionEntry, idx: number) => void;
  onClearHistory: () => void;
}

export const AppSidebar: React.FC<AppSidebarProps> = React.memo(({
  layers,
  selectedLayer,
  onSelectLayer,
  onRefreshLayers,
  undoing,
  redoing,
  onHistory,
  actionHistory,
  rerunningIdx,
  onRerunAction,
  onClearHistory,
}) => {
  return (
    <Sidebar side="end" collapsible="offcanvas" aria-label="لوحة الطبقات والسجل" value={selectedLayer}>
      <SidebarHeader>
        <div className="sidebar-header-row">
          <span className="sidebar-title">أدوات المستند</span>
        </div>
      </SidebarHeader>

      <ScrollArea bar={54} foot={64}>
        <SidebarContent>
          {/* Document Layers */}
          <SidebarGroup>
            <SidebarGroupLabel>طبقات المستند</SidebarGroupLabel>
            <SidebarGroupAction aria-label="تحديث قائمة الطبقات" title="تحديث قائمة الطبقات" onClick={onRefreshLayers}>
              <RefreshIcon />
            </SidebarGroupAction>
            <SidebarGroupContent>
              {layers.length === 0 ? (
                <div className="sidebar-empty">افتح مستنداً في الفوتوشوب لعرض طبقاته</div>
              ) : (
                <SidebarMenu>
                  {layers.map((layer, index) => {
                    const kindLower = String(layer.kind || '').toLowerCase();
                    const isGroup = kindLower.includes('group') || kindLower.includes('layerset');
                    const isText = kindLower.includes('text');
                    const kindLabel = isGroup ? 'مجموعة' : isText ? 'نص' : 'طبقة';
                    const isVisible = layer.visible !== false;
                    const opacityText =
                      typeof layer.opacity === 'number' && layer.opacity < 100
                        ? `${Math.round(layer.opacity)}%`
                        : null;

                    return (
                      <SidebarMenuItem key={`${layer.name}-${index}`}>
                        <SidebarMenuButton
                          value={layer.name}
                          onClick={() => onSelectLayer(layer.name)}
                          title={layer.name}
                        >
                          <EyeIcon off={!isVisible} />
                          <span className="layer-name-text">{layer.name}</span>
                        </SidebarMenuButton>
                        <SidebarMenuBadge>
                          {opacityText ? `${kindLabel} · ${opacityText}` : kindLabel}
                        </SidebarMenuBadge>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              )}
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarSeparator />

          {/* Executed MCP Actions Log (Collapsible for minimal clutter) */}
          <SidebarGroup collapsible defaultOpen={false}>
            <SidebarGroupLabel>الإجراءات المنفذة ({actionHistory.length})</SidebarGroupLabel>
            <SidebarGroupAction aria-label="مسح السجل" title="مسح السجل" onClick={onClearHistory}>
              <TrashIcon />
            </SidebarGroupAction>
            <SidebarGroupContent>
              {actionHistory.length === 0 ? (
                <div className="sidebar-empty">لا توجد إجراءات سابقة</div>
              ) : (
                <SidebarMenu>
                  {actionHistory.map((entry, idx) => (
                    <SidebarMenuItem key={`${entry.tool}-${entry.ts || idx}`}>
                      <SidebarMenuButton size="sm" title={entry.summary || entry.tool}>
                        <span className="action-tool-name">{entry.tool}</span>
                      </SidebarMenuButton>
                      <SidebarMenuAction
                        showOnHover
                        aria-label={`إعادة تشغيل ${entry.tool}`}
                        title="إعادة تشغيل هذا الإجراء"
                        disabled={rerunningIdx === idx}
                        onClick={() => onRerunAction(entry, idx)}
                      >
                        <PlayIcon />
                      </SidebarMenuAction>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              )}
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </ScrollArea>

      <SidebarFooter>
        <div className="sidebar-history-footer">
          <Button
            size="sm"
            icon={<UndoIcon />}
            loading={undoing}
            onClick={() => onHistory('undo')}
            style={{ flex: 1 }}
            title="تراجع خطوة واحدة في الفوتوشوب"
          >
            تراجع
          </Button>
          <Button
            size="sm"
            icon={<RedoIcon />}
            loading={redoing}
            onClick={() => onHistory('redo')}
            style={{ flex: 1 }}
            title="إعادة خطوة واحدة في الفوتوشوب"
          >
            إعادة
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
});
AppSidebar.displayName = 'AppSidebar';
