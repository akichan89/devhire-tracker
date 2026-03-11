import { task } from "@trigger.dev/sdk/v3";

export const logApplication = task({
    id: "log-application",
    run: async (payload: { company: string, role: string, status: string, userId: string }) => {
        console.log('New Application: ', payload);
    }
})
