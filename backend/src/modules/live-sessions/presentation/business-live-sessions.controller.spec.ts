import { PERMISSIONS_KEY } from "@shared/decorators";
import { NotFoundDomainError } from "@shared/errors";

import { BusinessGoogleCalendarController } from "./business-google-calendar.controller";
import { BusinessLiveSessionsController } from "./business-live-sessions.controller";
import { PublicLiveSessionsController } from "./public-live-sessions.controller";

const perms = (ctrl: { prototype: object }, method: string) =>
  Reflect.getMetadata(PERMISSIONS_KEY, (ctrl.prototype as Record<string, object>)[method]!);

describe("BusinessLiveSessionsController", () => {
  const schedule = { execute: jest.fn() };
  const cancel = { execute: jest.fn() };
  const setReplay = { execute: jest.fn() };
  const list = { listForCourse: jest.fn(), listForModule: jest.fn(), listForTenant: jest.fn() };
  const attendance = { list: jest.fn(), mark: jest.fn() };
  const calendar = { executeForTenant: jest.fn() };
  const courses = { assertCourseInTenant: jest.fn(), findManyInTenant: jest.fn() };
  const content = { assertModuleInTenant: jest.fn() };
  const joinUrl = { execute: jest.fn() };
  const controller = new BusinessLiveSessionsController(
    schedule as never,
    cancel as never,
    setReplay as never,
    list as never,
    attendance as never,
    calendar as never,
    courses as never,
    content as never,
    joinUrl as never,
  );
  const sessionRow = {
    id: "s1",
    title: "T",
    moduleId: "m1",
    startAt: new Date("2999-06-01T10:00:00Z"),
    durationMinutes: 60,
    capacity: 5,
    status: "SCHEDULED",
    meetLink: "https://meet",
    replayUrl: null,
    secret: "x",
  };

  beforeEach(() => jest.resetAllMocks());

  it.each(["schedule", "listForCourse", "listAttendance", "markAttendance", "ics", "cancel", "setReplay"])(
    "sécurité : %s exige live-sessions.manage",
    (method) => {
      expect(perms(BusinessLiveSessionsController, method)).toEqual(["live-sessions.manage"]);
    },
  );

  it("ics : en-têtes de sécurité (no-store, nosniff, text/calendar)", () => {
    const headers = Reflect.getMetadata("__headers__", BusinessLiveSessionsController.prototype.ics) as Array<{
      name: string;
      value: string;
    }>;
    expect(Object.fromEntries(headers.map((h) => [h.name, h.value]))).toEqual({
      "Content-Type": "text/calendar; charset=utf-8",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    });
  });

  describe("schedule", () => {
    const dto = { title: "T", startAt: "2026-06-01T10:00:00Z", durationMinutes: 60, timezone: "UTC", capacity: 5 };

    it("sans module : contrôle du tenant du cours puis planifie", async () => {
      schedule.execute.mockResolvedValue({ id: "s1", meetLink: "https://meet", status: "SCHEDULED", extra: 1 });
      const res = await controller.schedule("t1", "c1", dto as never);
      expect(courses.assertCourseInTenant).toHaveBeenCalledWith("c1", "t1");
      expect(content.assertModuleInTenant).not.toHaveBeenCalled();
      expect(schedule.execute).toHaveBeenCalledWith({
        courseId: "c1",
        moduleId: undefined,
        title: "T",
        startAt: new Date("2026-06-01T10:00:00Z"),
        durationMinutes: 60,
        timezone: "UTC",
        capacity: 5,
      });
      expect(res).toEqual({ id: "s1", meetLink: "https://meet", status: "SCHEDULED" });
    });

    it("avec module de la formation : accepté", async () => {
      content.assertModuleInTenant.mockResolvedValue("c1");
      schedule.execute.mockResolvedValue({ id: "s1", meetLink: null, status: "SCHEDULED" });
      await controller.schedule("t1", "c1", { ...dto, moduleId: "m1" } as never);
      expect(content.assertModuleInTenant).toHaveBeenCalledWith("m1", "t1");
      expect(schedule.execute).toHaveBeenCalled();
    });

    it("module d'une autre formation : 404 et rien n'est planifié", async () => {
      content.assertModuleInTenant.mockResolvedValue("autre");
      await expect(controller.schedule("t1", "c1", { ...dto, moduleId: "m1" } as never)).rejects.toBeInstanceOf(
        NotFoundDomainError,
      );
      expect(schedule.execute).not.toHaveBeenCalled();
    });

    it("cours d'un autre tenant : erreur propagée", async () => {
      courses.assertCourseInTenant.mockRejectedValue(new NotFoundDomainError("c1"));
      await expect(controller.schedule("t1", "c1", dto as never)).rejects.toBeInstanceOf(NotFoundDomainError);
      expect(schedule.execute).not.toHaveBeenCalled();
    });
  });

  describe("listAll", () => {
    it("liste toutes les sessions du tenant avec le titre de leur formation", async () => {
      list.listForTenant.mockResolvedValue([{ ...sessionRow, courseId: "c1" }, { ...sessionRow, id: "s2", courseId: "c9" }]);
      courses.findManyInTenant.mockResolvedValue([{ id: "c1", title: "Formation 1" }]);
      const res = await controller.listAll("t1");
      expect(courses.findManyInTenant).toHaveBeenCalledWith(["c1", "c9"], "t1");
      expect(res.map((r) => [r.id, r.courseTitle])).toEqual([["s1", "Formation 1"], ["s2", null]]);
    });

    it("tenant sans session : aucune requête de formations", async () => {
      list.listForTenant.mockResolvedValue([]);
      expect(await controller.listAll("t1")).toEqual([]);
      expect(courses.findManyInTenant).not.toHaveBeenCalled();
    });
  });

  describe("listForCourse", () => {
    it("liste par cours et projette les champs publics", async () => {
      list.listForCourse.mockResolvedValue([sessionRow]);
      const res = await controller.listForCourse("t1", "c1");
      expect(courses.assertCourseInTenant).toHaveBeenCalledWith("c1", "t1");
      expect(list.listForCourse).toHaveBeenCalledWith("c1");
      expect(res).toEqual([
        {
          id: "s1",
          title: "T",
          moduleId: "m1",
          startAt: sessionRow.startAt,
          durationMinutes: 60,
          capacity: 5,
          status: "SCHEDULED",
          meetLink: "https://meet",
          replayUrl: null,
        },
      ]);
    });

    it("n'expose plus le lien d'une session terminée", async () => {
      list.listForCourse.mockResolvedValue([
        { ...sessionRow, status: "COMPLETED" },
        { ...sessionRow, id: "s2", startAt: new Date("2000-01-01T10:00:00Z") },
      ]);
      const res = await controller.listForCourse("t1", "c1");
      expect(res.map((r) => r.meetLink)).toEqual([null, null]);
    });

    it("liste par module quand moduleId est fourni (après contrôle de portée)", async () => {
      content.assertModuleInTenant.mockResolvedValue("c1");
      list.listForModule.mockResolvedValue([]);
      expect(await controller.listForCourse("t1", "c1", "m1")).toEqual([]);
      expect(list.listForModule).toHaveBeenCalledWith("m1");
      expect(list.listForCourse).not.toHaveBeenCalled();
    });
  });

  it("listAttendance délègue avec le tenant", async () => {
    attendance.list.mockResolvedValue([{ userId: "u1" }]);
    expect(await controller.listAttendance("t1", "s1")).toEqual([{ userId: "u1" }]);
    expect(attendance.list).toHaveBeenCalledWith("s1", "t1");
  });

  it("joinUrl : vérifie le tenant puis renvoie le lien modérateur", async () => {
    attendance.list.mockResolvedValue([]);
    joinUrl.execute.mockResolvedValue({ joinUrl: "https://v.test/r?jwt=x" });
    await expect(controller.joinUrl("t1", { userId: "admin" } as never, "s1")).resolves.toEqual({
      liveSessionId: "s1",
      joinUrl: "https://v.test/r?jwt=x",
    });
    expect(attendance.list).toHaveBeenCalledWith("s1", "t1");
    expect(joinUrl.execute).toHaveBeenCalledWith("s1", "admin", { moderator: true });
  });

  it("markAttendance transmet l'auteur du pointage et renvoie le statut", async () => {
    attendance.mark.mockResolvedValue("PRESENT");
    const res = await controller.markAttendance("t1", { userId: "admin" } as never, "s1", {
      userId: "u1",
      present: true,
    } as never);
    expect(attendance.mark).toHaveBeenCalledWith("s1", "t1", "u1", true, "admin");
    expect(res).toEqual({ liveSessionId: "s1", userId: "u1", status: "PRESENT" });
  });

  it("ics renvoie le contenu et fixe Content-Disposition", async () => {
    calendar.executeForTenant.mockResolvedValue({ filename: "s.ics", content: "BEGIN:VCALENDAR" });
    const response = { setHeader: jest.fn() };
    expect(await controller.ics("t1", "s1", response as never)).toBe("BEGIN:VCALENDAR");
    expect(calendar.executeForTenant).toHaveBeenCalledWith("s1", "t1");
    expect(response.setHeader).toHaveBeenCalledWith("Content-Disposition", 'attachment; filename="s.ics"');
  });

  it("ics : propage 404 sans positionner d'en-tête", async () => {
    calendar.executeForTenant.mockRejectedValue(new NotFoundDomainError("s"));
    const response = { setHeader: jest.fn() };
    await expect(controller.ics("t1", "s1", response as never)).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(response.setHeader).not.toHaveBeenCalled();
  });

  it("cancel et setReplay délèguent avec le tenant", async () => {
    expect(await controller.cancel("t1", "s1")).toEqual({ liveSessionId: "s1", status: "CANCELED" });
    expect(cancel.execute).toHaveBeenCalledWith("s1", "t1");
    expect(await controller.setReplay("t1", "s1", { replayUrl: "https://r" } as never)).toEqual({
      liveSessionId: "s1",
    });
    expect(setReplay.execute).toHaveBeenCalledWith("s1", "t1", "https://r");
  });

  it("cancel propage une erreur de domaine", async () => {
    cancel.execute.mockRejectedValue(new NotFoundDomainError("s"));
    await expect(controller.cancel("t1", "s1")).rejects.toBeInstanceOf(NotFoundDomainError);
  });
});

describe("PublicLiveSessionsController", () => {
  const authorize = { assertCourseAccess: jest.fn(), assertSessionAccess: jest.fn() };
  const list = { listForCourse: jest.fn() };
  const register = { execute: jest.fn() };
  const record = { recordJoin: jest.fn(), recordLeave: jest.fn() };
  const calendar = { execute: jest.fn() };
  const joinUrl = { execute: jest.fn().mockResolvedValue({ joinUrl: "https://meet.test/room" }) };
  const controller = new PublicLiveSessionsController(
    authorize as never,
    list as never,
    register as never,
    record as never,
    calendar as never,
    joinUrl as never,
  );
  const user = { userId: "u1" } as never;

  beforeEach(() => jest.resetAllMocks());

  it.each(["listForCourse", "calendar", "register", "join", "leave"])(
    "sécurité : %s exige learner.take-lesson",
    (method) => {
      expect(perms(PublicLiveSessionsController, method)).toEqual(["learner.take-lesson"]);
    },
  );

  it("calendar : deux chemins et en-têtes no-store/nosniff", () => {
    expect(Reflect.getMetadata("path", PublicLiveSessionsController.prototype.calendar)).toEqual([
      ":liveSessionId/calendar.ics",
      ":liveSessionId/ics",
    ]);
    const headers = Reflect.getMetadata("__headers__", PublicLiveSessionsController.prototype.calendar) as Array<{
      name: string;
      value: string;
    }>;
    expect(headers.map((h) => h.name).sort()).toEqual(["Cache-Control", "Content-Type", "X-Content-Type-Options"]);
  });

  it("listForCourse : contrôle d'accès à la formation puis projection sans champs internes", async () => {
    list.listForCourse.mockResolvedValue([
      { id: "s1", title: "T", startAt: new Date("2999-01-01T00:00:00Z"), durationMinutes: 30, status: "SCHEDULED", meetLink: "m", replayUrl: null, capacity: 9, tenantId: "t1" },
    ]);
    const res = await controller.listForCourse(user, "t1", "c1");
    expect(authorize.assertCourseAccess).toHaveBeenCalledWith("c1", "u1", "t1");
    expect(res).toEqual([
      { id: "s1", title: "T", startAt: new Date("2999-01-01T00:00:00Z"), durationMinutes: 30, status: "SCHEDULED", meetLink: "m", replayUrl: null },
    ]);
  });

  it("listForCourse : accès refusé, rien n'est listé", async () => {
    authorize.assertCourseAccess.mockRejectedValue(new NotFoundDomainError("c"));
    await expect(controller.listForCourse(user, "t1", "c1")).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(list.listForCourse).not.toHaveBeenCalled();
  });

  it("calendar : renvoie le contenu et Content-Disposition", async () => {
    calendar.execute.mockResolvedValue({ filename: "x.ics", content: "ICS" });
    const response = { setHeader: jest.fn() };
    expect(await controller.calendar("s1", user, "t1", response as never)).toBe("ICS");
    expect(calendar.execute).toHaveBeenCalledWith("s1", "u1", "t1");
    expect(response.setHeader).toHaveBeenCalledWith("Content-Disposition", 'attachment; filename="x.ics"');
  });

  it("register / join / leave : autorisent la session avant d'agir", async () => {
    joinUrl.execute.mockResolvedValue({ joinUrl: "https://meet.test/room" });
    expect(await controller.register("s1", user, "t1")).toEqual({ liveSessionId: "s1", registered: true });
    expect(register.execute).toHaveBeenCalledWith("s1", "u1");
    expect(await controller.join("s1", user, "t1")).toEqual({ liveSessionId: "s1", joinUrl: "https://meet.test/room" });
    expect(joinUrl.execute).toHaveBeenCalledWith("s1", "u1", { moderator: false });
    expect(record.recordJoin).toHaveBeenCalledWith("s1", "u1");
    expect(await controller.leave("s1", user, "t1")).toEqual({ liveSessionId: "s1" });
    expect(record.recordLeave).toHaveBeenCalledWith("s1", "u1");
    expect(authorize.assertSessionAccess).toHaveBeenCalledTimes(3);
    expect(authorize.assertSessionAccess).toHaveBeenCalledWith("s1", "u1", "t1");
  });

  it("register / join / leave : aucune action si l'accès est refusé", async () => {
    authorize.assertSessionAccess.mockRejectedValue(new NotFoundDomainError("s"));
    await expect(controller.register("s1", user, "t1")).rejects.toBeInstanceOf(NotFoundDomainError);
    await expect(controller.join("s1", user, "t1")).rejects.toBeInstanceOf(NotFoundDomainError);
    await expect(controller.leave("s1", user, "t1")).rejects.toBeInstanceOf(NotFoundDomainError);
    expect(register.execute).not.toHaveBeenCalled();
    expect(record.recordJoin).not.toHaveBeenCalled();
    expect(record.recordLeave).not.toHaveBeenCalled();
  });
});

describe("BusinessGoogleCalendarController", () => {
  const status = { execute: jest.fn() };
  const start = { execute: jest.fn() };
  const complete = { execute: jest.fn() };
  const disconnect = { execute: jest.fn() };
  const controller = new BusinessGoogleCalendarController(
    status as never,
    start as never,
    complete as never,
    disconnect as never,
  );

  beforeEach(() => jest.resetAllMocks());

  it.each(["status", "connect", "callback", "disconnect"])("sécurité : %s exige live-sessions.manage", (method) => {
    expect(perms(BusinessGoogleCalendarController, method)).toEqual(["live-sessions.manage"]);
  });

  it("codes HTTP : connect/callback 200, disconnect 204", () => {
    const code = (m: "connect" | "callback" | "disconnect") =>
      Reflect.getMetadata("__httpCode__", BusinessGoogleCalendarController.prototype[m]);
    expect(code("connect")).toBe(200);
    expect(code("callback")).toBe(200);
    expect(code("disconnect")).toBe(204);
  });

  it("status délègue avec le tenant", async () => {
    status.execute.mockResolvedValue({ connected: false });
    expect(await controller.status("t1")).toEqual({ connected: false });
    expect(status.execute).toHaveBeenCalledWith("t1");
  });

  it("connect lie le consentement au tenant et à l'utilisateur", async () => {
    start.execute.mockResolvedValue({ url: "https://google" });
    expect(await controller.connect("t1", { userId: "u1" } as never)).toEqual({ url: "https://google" });
    expect(start.execute).toHaveBeenCalledWith("t1", "u1");
  });

  it("callback transmet code et state avec tenant et utilisateur", async () => {
    complete.execute.mockResolvedValue({ connected: true });
    const res = await controller.callback("t1", { userId: "u1" } as never, { code: "c", state: "s" });
    expect(complete.execute).toHaveBeenCalledWith({ tenantId: "t1", userId: "u1", code: "c", state: "s" });
    expect(res).toEqual({ connected: true });
  });

  it("callback propage l'erreur d'état invalide", async () => {
    complete.execute.mockRejectedValue(new Error("state"));
    await expect(controller.callback("t1", { userId: "u1" } as never, { code: "c", state: "s" })).rejects.toThrow(
      "state",
    );
  });

  it("disconnect délègue et ne renvoie rien", async () => {
    expect(await controller.disconnect("t1")).toBeUndefined();
    expect(disconnect.execute).toHaveBeenCalledWith("t1");
  });
});
