import { SURVEY_AUDIENCES } from '~/data/surveys';

function openMessage(error: unknown): { statusCode: number; message: string } {
  const candidate = error as {
    statusCode?: number;
    status?: number;
    statusMessage?: string;
    message?: string;
    data?: { message?: string | string[]; statusMessage?: string };
  };
  const rawStatus = candidate?.statusCode ?? candidate?.status ?? 502;
  const statusCode = Number.isInteger(rawStatus) && rawStatus >= 400 && rawStatus < 600 ? Number(rawStatus) : 502;
  const rawMessage = candidate?.data?.message ?? candidate?.data?.statusMessage ?? candidate?.statusMessage ?? candidate?.message;
  const message = Array.isArray(rawMessage) ? rawMessage.join(' ') : rawMessage;
  return {
    statusCode,
    message:
      typeof message === 'string' && message && !/^\\d+\\b/.test(message)
        ? message
        : 'The survey service is not available right now.',
  };
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event);
  if (String(config.public.surveyOpen) !== 'true') {
    throw createError({
      statusCode: 403,
      statusMessage: 'Submissions are closed until approvals are complete.',
    });
  }

  const ingestKey = String(config.surveyIngestKey || '');
  if (!ingestKey) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Survey submissions are not configured.',
    });
  }

  const apiUrl = String(config.apiUrl || '').replace(/\/$/, '');
  if (!apiUrl) {
    throw createError({
      statusCode: 503,
      statusMessage: 'The survey service URL is not configured.',
    });
  }

  const body = await readBody(event).catch(() => null);
  if (
    !body ||
    typeof body !== 'object' ||
    !SURVEY_AUDIENCES.includes(body.audience) ||
    body.consent !== true ||
    !body.answers ||
    typeof body.answers !== 'object' ||
    Array.isArray(body.answers)
  ) {
    throw createError({
      statusCode: 400,
      statusMessage: 'The survey response is incomplete or invalid.',
    });
  }

  try {
    return await $fetch(`${apiUrl}/api/surveys`, {
      method: 'POST',
      headers: {
        'x-survey-ingest-key': ingestKey,
      },
      body: {
        audience: body.audience,
        consent: true,
        formVersion: typeof body.formVersion === 'string' ? body.formVersion.slice(0, 20) : '1.0',
        answers: body.answers,
      },
    });
  } catch (error) {
    const mapped = openMessage(error);
    throw createError({
      statusCode: mapped.statusCode === 401 ? 503 : mapped.statusCode,
      statusMessage: mapped.statusCode === 401 ? 'Survey submissions are temporarily unavailable.' : mapped.message,
    });
  }
});
