import { ITenantContext } from '@metaos/core';

export interface IBackgroundJob<T = unknown> {
  jobId: string;
  queueName: string;
  tenantId: string;
  payload: T;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  retries: number;
}

export class BackgroundJobManager {
  private static jobs: Map<string, IBackgroundJob> = new Map();

  public static async enqueueJob<T>(context: ITenantContext, queueName: string, payload: T): Promise<IBackgroundJob<T>> {
    const jobId = `job_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const job: IBackgroundJob<T> = {
      jobId,
      queueName,
      tenantId: context.tenantId,
      payload,
      status: 'PENDING',
      retries: 0
    };

    this.jobs.set(jobId, job as IBackgroundJob);
    return job;
  }

  public static async processJob(jobId: string, workerFn: (job: IBackgroundJob) => Promise<void>): Promise<void> {
    const job = this.jobs.get(jobId);
    if (!job) return;

    job.status = 'RUNNING';
    try {
      await workerFn(job);
      job.status = 'COMPLETED';
    } catch (err) {
      job.retries += 1;
      job.status = 'FAILED';
    }
  }
}
