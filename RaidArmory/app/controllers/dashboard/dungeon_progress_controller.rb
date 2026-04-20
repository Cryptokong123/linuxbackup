class Dashboard::DungeonProgressController < ApplicationController
  before_action :require_login

  def show
    @dungeon_progress = current_user.dungeon_progress || current_user.create_dungeon_progress
  end

  def edit
    @dungeon_progress = current_user.dungeon_progress || current_user.create_dungeon_progress
  end

  def update
    @dungeon_progress = current_user.dungeon_progress || current_user.create_dungeon_progress
    if @dungeon_progress.update(dungeon_params)
      redirect_to dashboard_dungeon_progress_path, notice: "Progress saved."
    else
      render :edit, status: :unprocessable_entity
    end
  end

  private

  def dungeon_params
    params.require(:dungeon_progress).permit(
      :dragon, :ice_golem, :spider, :fire_knight, :minotaur,
      :clan_boss_difficulty, :hydra_difficulty, :demon_lord,
      :sand_devil, :iron_twins
    )
  end
end
