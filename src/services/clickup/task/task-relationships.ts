/**
 * SPDX-FileCopyrightText: © 2025 Talib Kareem <taazkareem@icloud.com>
 * SPDX-License-Identifier: MIT
 *
 * ClickUp Task Service - Relationships Module
 *
 * Handles task relationship operations including:
 * - Creating task links/relationships
 * - Retrieving task links
 * - Deleting task links
 *
 * Based on ClickUp API: https://clickup.com/api/clickupreference/operation/Addtasklink/
 */

import { TaskServiceCore } from './task-core.js';
import { ClickUpServiceError, ErrorCode, ServiceResponse } from '../base.js';

/**
 * Task link/relationship data structure
 */
export interface TaskLink {
  task_id: string;
  link_id: string;
  date_created: string;
  userid: string;
  workspace_id: string;
}

/**
 * Response from adding a task link
 */
export interface AddTaskLinkResponse {
  task_id: string;
  link_id: string;
}

/**
 * TaskRelationshipsService handles task relationship operations
 * Only depends on TaskServiceCore for base functionality.
 */
export class TaskRelationshipsService extends TaskServiceCore {

  /**
   * Create a link/relationship between two tasks
   * @param taskId The ID of the task to link from
   * @param targetTaskId The ID of the task to link to
   * @param linksTo Optional: Specify true if this is a "links_to" relationship
   * @returns Response containing task_id and link_id
   */
  async addTaskLink(
    taskId: string,
    targetTaskId: string,
    linksTo: boolean = true
  ): Promise<ServiceResponse<AddTaskLinkResponse>> {
    this.logOperation('addTaskLink', { taskId, targetTaskId, linksTo });

    try {
      return await this.makeRequest(async () => {
        // Note: The ClickUp API endpoint is POST /task/{task_id}/link/{links_to}
        // The target task ID is in the URL path, no request body is needed
        const response = await this.client.post<AddTaskLinkResponse>(
          `/task/${taskId}/link/${targetTaskId}`
          // No request body - the API doesn't accept one for this endpoint
        );

        return {
          success: true,
          data: response.data,
          message: `Successfully created link between tasks ${taskId} and ${targetTaskId}`
        };
      });
    } catch (error) {
      throw this.handleError(
        error,
        `Failed to create link between tasks ${taskId} and ${targetTaskId}`
      );
    }
  }

  /**
   * Get all links/relationships for a task
   * @param taskId The ID of the task to get links for
   * @returns Array of task links
   */
  async getTaskLinks(taskId: string): Promise<ServiceResponse<TaskLink[]>> {
    this.logOperation('getTaskLinks', { taskId });

    try {
      return await this.makeRequest(async () => {
        const response = await this.client.get<{ links: TaskLink[] }>(
          `/task/${taskId}/link`
        );

        // Handle potential response formats
        const links = response.data.links || [];

        return {
          success: true,
          data: links,
          message: `Retrieved ${links.length} link(s) for task ${taskId}`
        };
      });
    } catch (error) {
      throw this.handleError(error, `Failed to get links for task ${taskId}`);
    }
  }

  /**
   * Delete a link/relationship between tasks
   * @param taskId The ID of the task
   * @param linkId The ID of the link to delete
   * @returns Success response
   */
  async deleteTaskLink(
    taskId: string,
    linkId: string
  ): Promise<ServiceResponse<void>> {
    this.logOperation('deleteTaskLink', { taskId, linkId });

    try {
      return await this.makeRequest(async () => {
        await this.client.delete(`/task/${taskId}/link/${linkId}`);

        return {
          success: true,
          data: undefined,
          message: `Successfully deleted link ${linkId} from task ${taskId}`
        };
      });
    } catch (error) {
      throw this.handleError(
        error,
        `Failed to delete link ${linkId} from task ${taskId}`
      );
    }
  }
}
