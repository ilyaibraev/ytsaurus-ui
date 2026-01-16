import {ECameraScaleLevel} from '@gravity-ui/graph';

import {YTGraphBlock, YTGraphCanvasBlock} from '../../../../components/YTGraph';

import {type NodeDetails, NodeProgress} from '../models/plan';
import {OperationSchemas} from '../utils';
import {GRAPH_COLORS} from '../../../../components/YTGraph/constants';
import {getCssColor} from '../../../../utils/get-css-color';

export type QueriesBlockMeta = {
    level: ECameraScaleLevel;
    nodeProgress?: NodeProgress;
    schemas?: OperationSchemas;
    details?: NodeDetails;

    icon: {
        src: string;
        height?: number;
        width?: number;
    };
    bottomText?: string;
    textSize?: number;
    padding?: number;
};

export type ZoomMode = 'minimalistic' | 'schematic' | 'detailed';
export type QueriesNodeBlock = YTGraphBlock<string, QueriesBlockMeta>;

const DEFAULT_ICON_OFFSET = 20;

export class QueriesCanvasBlock extends YTGraphCanvasBlock<QueriesNodeBlock> {
    icon: null | HTMLImageElement = null;

    override renderDetailedView() {
        this.renderBlock('schematic');
    }

    override renderBlock(mode: ZoomMode) {
        this.drawBorder({
            progressPercent: this.getProgressPercent(),
            inProgress: this.checkNodeProgress(),
        });
        this.renderContent(mode);
        this.drawJobCounter();
    }

    protected drawBottomText(bottomText?: string) {
        if (!bottomText) return;

        this.context.ctx.fillStyle = this.context.colors.block?.text || GRAPH_COLORS.text;
        this.context.ctx.textAlign = 'center';
        this.renderText(bottomText, this.context.ctx, {
            rect: {
                x: this.state.x - this.state.width / 2,
                y: this.state.y + this.state.height + this.state.height / 5,
                width: this.state.width * 2,
                height: this.state.height - this.state.height / 5,
            },
            renderParams: {
                font: this.getFont('header'),
                wordWrap: false,
            },
        });
    }

    protected drawCounter(total: number) {
        const {x, y, height, width} = this.state;

        const counterX = x + width / 2;
        const counterY = y + height / 2;

        this.context.ctx.fillStyle = getCssColor('--g-color-text-dark-primary');
        this.context.ctx.textAlign = 'center';
        this.context.ctx.textBaseline = 'middle';
        this.context.ctx.font = this.getFont('header2');
        this.context.ctx.fillText(total.toString(), counterX, counterY);
    }

    private getProgressPercent() {
        const nodeProgress = this.state.meta.nodeProgress;
        if (this.state.meta.nodeProgress?.state === 'Finished') return 1;
        if (!nodeProgress || !nodeProgress.total) return 0;

        return (nodeProgress.completed || 0) / nodeProgress.total;
    }

    private checkNodeProgress() {
        const {nodeProgress} = this.state.meta;
        return (
            Boolean(nodeProgress?.state) && ['Started', 'InProgress'].includes(nodeProgress?.state!)
        );
    }

    private renderContent(mode: ZoomMode) {
        const {height, width, x, y} = this.state;
        const showIcon = this.getJobCount() === undefined;

        const showBottomText = mode === 'schematic' || mode === 'minimalistic';

        if (showBottomText) {
            this.drawBottomText(this.state.meta.bottomText || this.state.name);
        }
        if (showIcon) {
            this.drawIcon(
                this.state.meta.icon?.src,
                x + DEFAULT_ICON_OFFSET,
                y + DEFAULT_ICON_OFFSET,
                width - DEFAULT_ICON_OFFSET * 2,
                height - DEFAULT_ICON_OFFSET * 2,
            );
        }
    }

    private getJobCount() {
        const nodeProgress = this.state.meta.nodeProgress;
        if (!nodeProgress || !nodeProgress.total) return undefined;

        return nodeProgress.total + (nodeProgress.aborted || 0);
    }

    private drawJobCounter() {
        const total = this.getJobCount();
        if (total === undefined) return;

        this.drawCounter(total);
    }
}
